package com.rockskay.auth.dto;

import java.util.List;

public class DatabaseMetadataDto {
    private String tableName;
    private List<String> attributes;
    private Long entryCount;

    public DatabaseMetadataDto() {
    }

    public DatabaseMetadataDto(String tableName, List<String> attributes, Long entryCount) {
        this.tableName = tableName;
        this.attributes = attributes;
        this.entryCount = entryCount;
    }

    public String getTableName() {
        return tableName;
    }

    public List<String> getAttributes() {
        return attributes;
    }

    public Long getEntryCount() {
        return entryCount;
    }
}
