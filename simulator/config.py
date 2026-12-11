"""
Simulator configuration module.
Defines parameters for campus water tank level, flow meter, and pump status simulations.
"""
from pydantic import BaseModel


class SimulatorConfig(BaseModel):
    tick_interval_seconds: float = 2.0
    campus_name: str = "Apex Institute of Technology"
    total_blocks: int = 4
    default_tanks_per_block: int = 2
    api_target_url: str = "http://localhost:8000/api/v1"
