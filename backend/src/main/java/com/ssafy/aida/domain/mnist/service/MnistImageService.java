package com.ssafy.aida.domain.mnist.service;

import com.ssafy.aida.domain.mnist.dto.SaveMnistImageResponse;
import com.ssafy.aida.domain.mnist.entity.MnistUserImage;
import com.ssafy.aida.domain.mnist.repository.MnistUserImageRepository;
import com.ssafy.aida.global.exception.BusinessException;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import javax.imageio.ImageIO;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class MnistImageService {

    private static final String BAD_REQUEST_MESSAGE = "잘못된 요청입니다.";
    private static final String INTERNAL_SERVER_ERROR_MESSAGE = "서버 오류가 발생했습니다.";
    private static final long MAX_FILE_SIZE_BYTES = 2L * 1024L * 1024L;
    private static final String PNG_CONTENT_TYPE = "image/png";
    private static final int REQUIRED_IMAGE_WIDTH = 280;
    private static final int REQUIRED_IMAGE_HEIGHT = 280;

    private final MnistUserImageRepository mnistUserImageRepository;
    private final MnistImageStorage mnistImageStorage;

    public MnistImageService(
            MnistUserImageRepository mnistUserImageRepository,
            MnistImageStorage mnistImageStorage
    ) {
        this.mnistUserImageRepository = mnistUserImageRepository;
        this.mnistImageStorage = mnistImageStorage;
    }

    @Transactional
    public SaveMnistImageResponse save(Long userId, MultipartFile image, Integer label) {
        validateLabel(label);
        validateImageRequired(image);
        validateContentType(image);
        validateFileSize(image);

        ImageMetadata imageMetadata = readImageMetadata(image);
        validateImageDimensions(imageMetadata);

        String s3Key = uploadToStorage(userId, image);
        MnistUserImage saved = saveImage(userId, label, image, imageMetadata, s3Key);

        return new SaveMnistImageResponse(
                saved.getId(),
                saved.getLabel(),
                saved.getUploadStatus().name(),
                saved.getCreatedAt()
        );
    }

    private void validateLabel(Integer label) {
        if (label == null || label < 0 || label > 9) {
            throw badRequest();
        }
    }

    private void validateImageRequired(MultipartFile image) {
        if (image == null || image.isEmpty()) {
            throw badRequest();
        }
    }

    private void validateContentType(MultipartFile image) {
        String contentType = image.getContentType();
        if (!PNG_CONTENT_TYPE.equalsIgnoreCase(contentType)) {
            throw badRequest();
        }
    }

    private void validateFileSize(MultipartFile image) {
        if (image.getSize() > MAX_FILE_SIZE_BYTES) {
            throw badRequest();
        }
    }

    private ImageMetadata readImageMetadata(MultipartFile image) {
        try (InputStream inputStream = image.getInputStream()) {
            BufferedImage bufferedImage = ImageIO.read(inputStream);
            if (bufferedImage == null) {
                throw badRequest();
            }
            return new ImageMetadata(bufferedImage.getWidth(), bufferedImage.getHeight());
        } catch (IOException exception) {
            throw badRequest();
        }
    }

    private void validateImageDimensions(ImageMetadata imageMetadata) {
        if (imageMetadata.width() != REQUIRED_IMAGE_WIDTH || imageMetadata.height() != REQUIRED_IMAGE_HEIGHT) {
            throw badRequest();
        }
    }

    private String uploadToStorage(Long userId, MultipartFile image) {
        try {
            return mnistImageStorage.upload(userId, image);
        } catch (RuntimeException exception) {
            throw internalServerError();
        }
    }

    private MnistUserImage saveImage(
            Long userId,
            Integer label,
            MultipartFile image,
            ImageMetadata imageMetadata,
            String s3Key
    ) {
        try {
            return mnistUserImageRepository.save(new MnistUserImage(
                    userId,
                    label,
                    s3Key,
                    image.getSize(),
                    PNG_CONTENT_TYPE,
                    imageMetadata.width(),
                    imageMetadata.height()
            ));
        } catch (RuntimeException exception) {
            throw internalServerError();
        }
    }

    private BusinessException badRequest() {
        return new BusinessException(HttpStatus.BAD_REQUEST, BAD_REQUEST_MESSAGE);
    }

    private BusinessException internalServerError() {
        return new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, INTERNAL_SERVER_ERROR_MESSAGE);
    }

    private record ImageMetadata(
            int width,
            int height
    ) {
    }
}
