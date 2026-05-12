from sqlalchemy.orm import declarative_base
from sqlalchemy import Column, Integer, Float, String, DateTime

Base = declarative_base()

class SoldierLocation(Base):
    __tablename__ = "soldier_locations"
    id = Column(Integer, primary_key=True)
    soldier_id = Column(String(64), index=True)
    x = Column(Float)
    y = Column(Float)
    floor = Column(Integer)
    timestamp = Column(DateTime)
