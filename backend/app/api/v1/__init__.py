from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth,
    investigations,
    media,
    analysis,
    provenance,
    fusion,
    reports,
    assistant,
    health,
    models,
)

api_router = APIRouter()

api_router.include_router(health.router, prefix="/health", tags=["Health"])
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(investigations.router, prefix="/investigations", tags=["Investigations"])
api_router.include_router(media.router, prefix="/media", tags=["Media"])
api_router.include_router(analysis.router, prefix="/analysis", tags=["Analysis"])
api_router.include_router(provenance.router, prefix="/provenance", tags=["Provenance"])
api_router.include_router(fusion.router, prefix="/fusion", tags=["Evidence Fusion"])
api_router.include_router(reports.router, prefix="/reports", tags=["Reports"])
api_router.include_router(assistant.router, prefix="/assistant", tags=["AI Assistant"])
api_router.include_router(models.router, prefix="/models", tags=["Models"])