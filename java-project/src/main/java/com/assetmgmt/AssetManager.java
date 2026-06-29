package com.assetmgmt;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

public class AssetManager {
    private final List<Asset> assets;

    public AssetManager(List<Asset> assets) {
        this.assets = Collections.unmodifiableList(assets);
    }

    public List<Asset> listAssets() {
        return assets;
    }

    public Optional<Asset> findById(String id) {
        return assets.stream()
                .filter(asset -> asset.getId().equalsIgnoreCase(id))
                .findFirst();
    }

    public List<Asset> filterByType(String type) {
        return assets.stream()
                .filter(asset -> asset.getType().equalsIgnoreCase(type))
                .collect(Collectors.toList());
    }

    public double totalValue() {
        return assets.stream()
                .mapToDouble(Asset::getPurchasePrice)
                .sum();
    }

    public Map<String, Long> countByType() {
        return assets.stream()
                .collect(Collectors.groupingBy(Asset::getType, Collectors.counting()));
    }

    public String summaryReport() {
        StringBuilder report = new StringBuilder();
        report.append("Asset summary:\n");
        report.append("Total assets: ").append(assets.size()).append("\n");
        report.append("Total portfolio value: $").append(String.format("%.2f", totalValue())).append("\n");
        report.append("Count by type:\n");
        countByType().forEach((type, count) -> report.append("  - ").append(type).append(": ").append(count).append("\n"));
        return report.toString();
    }
}
