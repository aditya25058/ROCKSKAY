package com.rockskay.auth.util;

public class DomainUtils {
    public static String guessDomain(String name) {
        if (name == null || name.trim().isEmpty())
            return "generic.com";

        String clean = name.toLowerCase()
                .replaceAll("(?i)inc\\.?", "")
                .replaceAll("(?i)llc\\.?", "")
                .replaceAll("(?i)corp\\.?", "")
                .replaceAll("(?i)corporation", "")
                .replaceAll("(?i)limited", "")
                .replaceAll("(?i)ltd\\.?", "")
                .replaceAll("[^a-z0-9]", "")
                .trim();

        if (clean.contains("google"))
            return "google.com";
        if (clean.contains("microsoft"))
            return "microsoft.com";
        if (clean.contains("apple"))
            return "apple.com";
        if (clean.contains("amazon"))
            return "amazon.com";
        if (clean.contains("meta") || clean.contains("facebook"))
            return "meta.com";
        if (clean.contains("netflix"))
            return "netflix.com";
        if (clean.contains("spotify"))
            return "spotify.com";
        if (clean.contains("stripe"))
            return "stripe.com";
        if (clean.contains("linkedin"))
            return "linkedin.com";
        if (clean.contains("github"))
            return "github.com";
        if (clean.contains("openai"))
            return "openai.com";
        if (clean.contains("tesla"))
            return "tesla.com";
        if (clean.contains("adobe"))
            return "adobe.com";
        if (clean.contains("salesforce"))
            return "salesforce.com";
        if (clean.contains("uber"))
            return "uber.com";
        if (clean.contains("airbnb"))
            return "airbnb.com";
        if (clean.contains("slack"))
            return "slack.com";
        if (clean.contains("discord"))
            return "discord.com";

        return clean + ".com";
    }

    public static String getLogoUrl(String name) {
        return "https://img.logo.dev/" + guessDomain(name) + "?token=pk_shI88A1mRLC0UuH3D_h1_A";
    }
}
