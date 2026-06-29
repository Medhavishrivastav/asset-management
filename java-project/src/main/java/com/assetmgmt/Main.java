package com.assetmgmt;

import java.time.LocalDate;
import java.util.List;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        List<Asset> sampleAssets = List.of(
                new Asset("A001", "Workstation Alpha", "Hardware", LocalDate.of(2024, 2, 8), 1350.50),
                new Asset("A002", "Server Bravo", "Hardware", LocalDate.of(2023, 10, 1), 7899.99),
                new Asset("A003", "Office Suite", "Software", LocalDate.of(2025, 1, 15), 299.00),
                new Asset("A004", "Network Switch", "Network", LocalDate.of(2024, 11, 20), 1025.00),
                new Asset("A005", "Warranty Plan", "Service", LocalDate.of(2026, 3, 31), 450.00)
        );

        AssetManager manager = new AssetManager(sampleAssets);

        if (args.length == 0) {
            printSummary(manager);
            printUsage();
            return;
        }

        String command = args[0].toLowerCase();
        switch (command) {
            case "summary" -> printSummary(manager);
            case "search" -> {
                if (args.length < 2) {
                    System.out.println("Usage: search <asset-id>");
                } else {
                    manager.findById(args[1]).ifPresentOrElse(
                            System.out::println,
                            () -> System.out.println("Asset not found: " + args[1])
                    );
                }
            }
            case "filter" -> {
                if (args.length < 2) {
                    System.out.println("Usage: filter <type>");
                } else {
                    manager.filterByType(args[1]).forEach(System.out::println);
                }
            }
            default -> printUsage();
        }
    }

    private static void printSummary(AssetManager manager) {
        System.out.println(manager.summaryReport());
    }

    private static void printUsage() {
        System.out.println("\nJava Asset Manager commands:");
        System.out.println("  java -cp target/asset-management-java-0.1.0.jar com.assetmgmt.Main summary");
        System.out.println("  java -cp target/asset-management-java-0.1.0.jar com.assetmgmt.Main search <asset-id>");
        System.out.println("  java -cp target/asset-management-java-0.1.0.jar com.assetmgmt.Main filter <type>");
    }
}
