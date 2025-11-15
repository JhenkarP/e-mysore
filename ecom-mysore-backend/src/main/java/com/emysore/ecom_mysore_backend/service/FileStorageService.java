package com.emysore.ecom_mysore_backend.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class FileStorageService {

    private final String uploadDir = Paths.get("uploads").toAbsolutePath().toString() + "/";

    public String uploadFile(MultipartFile file) throws IOException {

        if (file == null || file.isEmpty() || file.getOriginalFilename() == null) {
            return null;
        }

        File folder = new File(uploadDir);
        if (!folder.exists()) {
            folder.mkdirs();
        }

        // Unique filename
        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();

        // Save file
        File destination = new File(folder, fileName);
        file.transferTo(destination);

        // URL path for frontend
        return "/uploads/" + fileName;
    }
}
