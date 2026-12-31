import json
from pathlib import Path
from typing import Any


PRODUCTS_FILE = Path(__file__).resolve().parent / "products.json"


def load_products() -> list[dict[str, Any]]:
    with PRODUCTS_FILE.open("r", encoding="utf-8") as handle:
        data = json.load(handle)
    if not isinstance(data, list):
        raise RuntimeError("Product catalogue must be a JSON list")
    return data


PRODUCTS = load_products()
PRODUCT_MAP = {str(product["id"]): product for product in PRODUCTS}


def list_products(category: str | None = None, search: str | None = None) -> list[dict[str, Any]]:
    result = PRODUCTS
    if category:
        result = [p for p in result if p["category"].lower() == category.lower()]
    if search:
        needle = search.lower()
        result = [
            p for p in result
            if needle in p["name"].lower()
            or needle in p["description"].lower()
            or needle in p["category"].lower()
        ]
    return result


def filter_products(
    *,
    category: str | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    available_only: bool = False,
) -> list[dict[str, Any]]:
    result = PRODUCTS
    if category:
        category_lower = category.lower()
        result = [p for p in result if p["category"].lower() == category_lower]
    if min_price is not None:
        result = [p for p in result if p["price"] >= min_price]
    if max_price is not None:
        result = [p for p in result if p["price"] <= max_price]
    if available_only:
        result = [p for p in result if p["stock"] > 0]
    return result


def get_product(product_id: str) -> dict[str, Any] | None:
    return PRODUCT_MAP.get(product_id)


def list_categories() -> list[str]:
    return sorted({str(product["category"]) for product in PRODUCTS})


def validate_product_ids(ids: list[str]) -> list[str]:
    valid = []
    seen = set()
    for product_id in ids:
        if product_id in PRODUCT_MAP and product_id not in seen:
            valid.append(product_id)
            seen.add(product_id)
    return valid
