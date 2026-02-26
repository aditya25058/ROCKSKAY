package com.rockskay.auth.dto;

import com.rockskay.auth.entity.Resume;

public class ResumeUploadResponseDto {
    private Resume resume;
    private ResumeParsedDataDto parsedData;

    public ResumeUploadResponseDto() {
    }

    public ResumeUploadResponseDto(Resume resume, ResumeParsedDataDto parsedData) {
        this.resume = resume;
        this.parsedData = parsedData;
    }

    public Resume getResume() {
        return resume;
    }

    public void setResume(Resume resume) {
        this.resume = resume;
    }

    public ResumeParsedDataDto getParsedData() {
        return parsedData;
    }

    public void setParsedData(ResumeParsedDataDto parsedData) {
        this.parsedData = parsedData;
    }
}
