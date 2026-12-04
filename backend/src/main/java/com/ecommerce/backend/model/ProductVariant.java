package com.ecommerce.backend.model;

import java.math.BigDecimal;

public class ProductVariant {

    private String sku;
    private String label;
    private String color;
    private String colorHex;
    private Integer ramGb;
    private Integer storageGb;
    private BigDecimal listPrice;
    private BigDecimal salePrice;
    private Integer stock;

    public ProductVariant() {}

    public ProductVariant(String sku, String label, String color, String colorHex,
                          Integer ramGb, Integer storageGb,
                          BigDecimal listPrice, BigDecimal salePrice, Integer stock) {
        this.sku = sku;
        this.label = label;
        this.color = color;
        this.colorHex = colorHex;
        this.ramGb = ramGb;
        this.storageGb = storageGb;
        this.listPrice = listPrice;
        this.salePrice = salePrice;
        this.stock = stock;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public String getColorHex() {
        return colorHex;
    }

    public void setColorHex(String colorHex) {
        this.colorHex = colorHex;
    }

    public Integer getRamGb() {
        return ramGb;
    }

    public void setRamGb(Integer ramGb) {
        this.ramGb = ramGb;
    }

    public Integer getStorageGb() {
        return storageGb;
    }

    public void setStorageGb(Integer storageGb) {
        this.storageGb = storageGb;
    }

    public BigDecimal getListPrice() {
        return listPrice;
    }

    public void setListPrice(BigDecimal listPrice) {
        this.listPrice = listPrice;
    }

    public BigDecimal getSalePrice() {
        return salePrice;
    }

    public void setSalePrice(BigDecimal salePrice) {
        this.salePrice = salePrice;
    }

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }
}
