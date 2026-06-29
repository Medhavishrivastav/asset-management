from datetime import date

from asset_manager import Asset, AssetManager


def create_sample_assets():
    return [
        Asset("A001", "Workstation Alpha", "Hardware", date(2024, 2, 8), 1350.50),
        Asset("A002", "Server Bravo", "Hardware", date(2023, 10, 1), 7899.99),
        Asset("A003", "Office Suite", "Software", date(2025, 1, 15), 299.00),
        Asset("A004", "Network Switch", "Network", date(2024, 11, 20), 1025.00),
        Asset("A005", "Warranty Plan", "Service", date(2026, 3, 31), 450.00),
    ]


def main() -> None:
    manager = AssetManager(create_sample_assets())

    print(manager.summary_report())
    print("\nSearch A003:")
    asset = manager.find_by_id("A003")
    print(asset if asset else "Asset not found")

    print("\nFilter Software assets:")
    for asset in manager.filter_by_type("Software"):
        print(asset)


if __name__ == "__main__":
    main()
