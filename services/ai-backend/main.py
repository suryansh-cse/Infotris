from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.v1.router import api_router

app = FastAPI(title='Infotris AI Backend', version='1.0.0')

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r'https?://(?:www\.)?(infotris\.com|suryansh-cse\.github\.io|localhost:3000)',
    allow_credentials=True,
    allow_methods=['GET', 'POST', 'OPTIONS'],
    allow_headers=['*',
    expose_headers=['*'],
)

app.include_router(api_router, prefix='/v1')
