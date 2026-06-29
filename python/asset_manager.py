from __future__ import annotations
from dataclasses import dataclass
from datetime import date
from typing import Iterable, List, Dict


@dataclass
class Asset:
    id: str
    name: str
    type: str
    purchase_date: date
    purchase_price: float


class AssetManager:
    def __init__(self, assets: Iterable[Asset]) -> None:
        self.assets: List[Asset] = list(assets)

    def list_assets(self) -> List[Asset]:
        return self.assets

    def find_by_id(self, asset_id: str) -> Asset | None:
        return next((asset for asset in self.assets if asset.id.lower() == asset_id.lower()), None)

    def filter_by_type(self, asset_type: str) -> List[Asset]:
        return [asset for asset in self.assets if asset.type.lower() == asset_type.lower()]

    def total_value(self) -> float:
        return sum(asset.purchase_price for asset in self.assets)

    def count_by_type(self) -> Dict[str, int]:
        counts: Dict[str, int] = {}
        for asset in self.assets:
            counts[asset.type] = counts.get(asset.type, 0) + 1
        return counts

    def summary_report(self) -> str:
        lines = [
            "Asset summary:",
            f"Total assets: {len(self.assets)}",
            f"Total portfolio value: ${self.total_value():.2f}",
            "Count by type:",
        ]
        lines += [f"  - {type_name}: {count}" for type_name, count in self.count_by_type().items()]
        return "\n".join(lines)
