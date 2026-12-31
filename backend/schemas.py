from typing import List, Optional
from pydantic import BaseModel, Field


class Product(BaseModel):
    id: str
    name: str
    category: str
    price: float
    description: str
    image: str
    stock: int
    specifications: dict[str, str]
    featured: bool = False


class ChatHistory(BaseModel):
    role: str = Field(pattern=r"^(user|assistant)$")
    content: str = Field(min_length=1, max_length=1000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    history: List[ChatHistory] = Field(default_factory=list, max_length=6)


class RecommendRequest(BaseModel):
    budget: Optional[float] = Field(default=None, ge=0)
    min_budget: Optional[float] = Field(default=None, ge=0)
    max_budget: Optional[float] = Field(default=None, ge=0)
    category: Optional[str] = Field(default=None, max_length=50)
    intent: str = Field(default="recommend", min_length=1, max_length=300)


class AIResponse(BaseModel):
    message: str
    recommended_product_ids: List[str] = Field(default_factory=list)
    products: List[Product] = Field(default_factory=list)


class HealthResponse(BaseModel):
    status: str
    service: str
    environment: str
    ai_configured: bool
