from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.core.security import get_current_user
from app.models.user import User
from app.services.preprocessor import get_sentences
from app.services.ai_detector import detect_ai_content

router = APIRouter()

class TextIn(BaseModel):
    text: str

@router.post("/")
def detect_ai(payload: TextIn, current_user: User = Depends(get_current_user)):
    sentences = get_sentences(payload.text)
    result = detect_ai_content(payload.text, sentences)
    return result
