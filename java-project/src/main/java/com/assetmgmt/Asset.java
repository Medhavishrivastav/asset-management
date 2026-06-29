package com.assetmgmt;

import java.time.LocalDate;

public class Asset {
    private final String id;
    private final String name;
    private final String type;
    private final LocalDate purchaseDate;
    private final double purchasePrice;

    public Asset(String id, String name, String type, LocalDate purchaseDate, double purchasePrice) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.purchaseDate = purchaseDate;
        this.purchasePrice = purchasePrice;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public String getType() { return type; }
    public LocalDate getPurchaseDate() { return purchaseDate; }
    public double getPurchasePrice() { return purchasePrice; }

    @Override
    public String toString() {
        return "Asset{" +
                "id='" + id + '\'' +
                ", name='" + name + '\'' +
                ", type='" + type + '\'' +
                ", purchaseDate=" + purchaseDate +
                ", purchasePrice=" + purchasePrice +
                '}';
    }
}
