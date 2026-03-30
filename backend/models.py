"""
Pydantic models for PomPilot API
"""

from typing import List, Optional
from pydantic import BaseModel, Field


class FoodPreferences(BaseModel):
    """Patient's food preferences and cooking habits"""
    likes: List[str] = Field(default_factory=list, description="Foods the patient likes")
    dislikes: List[str] = Field(default_factory=list, description="Foods the patient dislikes")
    cooking_habits: str = Field(default="", description="Patient's cooking habits and abilities")
    dietary_patterns: str = Field(default="", description="Patient's typical eating patterns")


class PatientBriefing(BaseModel):
    """Comprehensive patient briefing extracted from charting notes"""
    patient_id: str
    patient_name: str
    active_goals: List[str] = Field(default_factory=list, description="Current goals the patient is actively working on")
    hard_rules: List[str] = Field(default_factory=list, description="Absolute dietary restrictions (allergies, intolerances, medical restrictions)")
    food_preferences: FoodPreferences = Field(default_factory=FoodPreferences)
    communication_style: str = Field(default="", description="How the patient prefers to communicate")
    recent_dietitian_items: List[str] = Field(default_factory=list, description="Recent topics discussed with dietitian")
    compliance_snapshot: str = Field(default="", description="Summary of how well patient is following recommendations")
    key_health_context: str = Field(default="", description="Relevant medical conditions and context")
    last_updated: str = Field(default="", description="When this briefing was last generated")


class DraftRequest(BaseModel):
    """Request to draft a response to a patient message"""
    patient_id: str
    patient_message: str = Field(..., description="The message from the patient")
    tone: str = Field(default="encouraging", description="Tone: encouraging, direct, or educational")


class DraftResponse(BaseModel):
    """AI-drafted response to a patient message"""
    draft: str = Field(..., description="The drafted response text")
    context_used: List[str] = Field(default_factory=list, description="Which profile elements were referenced")
    warnings: List[str] = Field(default_factory=list, description="Any safety warnings or conflicts")


class HandoffSummary(BaseModel):
    """Summary for dietitian handoff"""
    patient_id: str
    patient_name: str
    summary: str = Field(..., description="Overall summary paragraph")
    foods_discussed: List[str] = Field(default_factory=list, description="Foods mentioned in recent interactions")
    patient_questions: List[str] = Field(default_factory=list, description="Questions that need RD input")
    adherence_notes: str = Field(default="", description="Notes on patient's adherence")
    flags_for_dietitian: List[str] = Field(default_factory=list, description="Important items needing RD attention")
    latest_interaction: Optional[dict] = Field(default=None, description="The most recent message exchange")


class PatientInfo(BaseModel):
    """Basic patient information"""
    id: str
    first_name: str
    last_name: str

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}"
