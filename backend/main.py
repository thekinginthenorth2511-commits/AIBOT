from fastapi import FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from .config import settings
from .security import limiter, rate_limit_handler
from .schemas import AIResponse, ChatRequest, HealthResponse, Product, RecommendRequest
from .product_service import get_product, list_categories, list_products, validate_product_ids
from .ai_service import (
    AIServiceError,
    ai_service,
    availability_fact,
    matching_products,
    out_of_stock_products,
    select_comparison_products,
)


app = FastAPI(title="Nova AI Commerce API", version="1.0.0")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, rate_limit_handler)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.frontend_origin.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["system"])
async def root() -> dict[str, str]:
    return {"service": "Nova AI Commerce API", "docs": "/docs"}


@app.get("/health", response_model=HealthResponse, tags=["system"])
async def health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        service="nova-ai-commerce",
        environment=settings.app_env,
        ai_configured=bool(settings.gemini_api_key),
    )


@app.get("/api/products", response_model=list[Product], tags=["products"])
@limiter.limit(settings.product_rate_limit)
async def products(request: Request, category: str | None = None, search: str | None = None):
    return list_products(category=category, search=search)


@app.get("/api/products/{product_id}", response_model=Product, tags=["products"])
@limiter.limit(settings.product_rate_limit)
async def product(request: Request, product_id: str):
    item = get_product(product_id)
    if item is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return item


@app.get("/api/categories", response_model=list[str], tags=["products"])
@limiter.limit(settings.product_rate_limit)
async def categories(request: Request):
    return list_categories()


def _with_products(result: dict) -> AIResponse:
    ids = validate_product_ids(result["recommended_product_ids"])
    products = [get_product(item_id) for item_id in ids]
    return AIResponse(
        message=result["message"],
        recommended_product_ids=ids,
        products=[Product(**item) for item in products if item],
    )


def _cheapest_response(message: str, products: list[dict] | None, result: dict) -> dict:
    text = message.lower()
    if "cheapest" not in text or not products or len(products) != 1:
        return result
    product = products[0]
    category = "headphone" if "headphone" in text else "matching product"
    result = dict(result)
    result["message"] = (
        f"The cheapest available matching {category} is {product['name']} "
        f"at ₹{product['price']:,.0f}. "
        "This is the cheapest match from backend-filtered results; "
        "the full catalogue may contain other options."
    )
    return result


@app.post("/api/ai/chat", response_model=AIResponse, tags=["ai"])
@limiter.limit(settings.ai_rate_limit)
async def ai_chat(request: Request, payload: ChatRequest):
    history = [{"role": item.role, "content": item.content} for item in payload.history]
    try:
        message = payload.message.strip()
        context_products = None
        fact = availability_fact(message)
        if "compare" in message.lower():
            context_products = select_comparison_products(message)
        elif "out of stock" in message.lower():
            context_products = out_of_stock_products()
        elif any(word in message.lower() for word in ("under", "below", "less than", "within", "between", "cheapest", "budget")):
            context_products = matching_products(message)
        result = await ai_service.generate(
            message,
            history,
            products=context_products,
            availability_fact=fact,
        )
        result = _cheapest_response(message, context_products, result)
    except AIServiceError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return _with_products(result)


@app.post("/api/ai/recommend", response_model=AIResponse, tags=["ai"])
@limiter.limit(settings.ai_rate_limit)
async def ai_recommend(request: Request, payload: RecommendRequest):
    parts = ["Recommend products from the supplied catalogue."]
    if payload.category:
        parts.append(f"Category: {payload.category}")
    if payload.min_budget is not None:
        parts.append(f"Minimum budget: {payload.min_budget}")
    if payload.max_budget is not None:
        parts.append(f"Maximum budget: {payload.max_budget}")
    elif payload.budget is not None:
        parts.append(f"Maximum budget: {payload.budget}")
    parts.append(f"Intent: {payload.intent}")
    try:
        message = " ".join(parts)
        context_products = matching_products(message)
        result = await ai_service.generate(message, [], products=context_products)
        result = _cheapest_response(message, context_products, result)
    except AIServiceError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return _with_products(result)
