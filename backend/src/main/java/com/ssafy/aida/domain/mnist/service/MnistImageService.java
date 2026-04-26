package com.ssafy.aida.domain.mnist.service;

import com.ssafy.aida.domain.mnist.dto.DeleteMnistImageResponse;
import com.ssafy.aida.domain.mnist.dto.GetMnistImageListItemResponse;
import com.ssafy.aida.domain.mnist.dto.GetMnistImageListResponse;
import com.ssafy.aida.domain.mnist.dto.SaveMnistImageResponse;
import com.ssafy.aida.domain.mnist.entity.MnistUserImage;
import com.ssafy.aida.domain.mnist.entity.UploadStatus;
import com.ssafy.aida.domain.mnist.repository.MnistUserImageRepository;
import com.ssafy.aida.global.exception.BusinessException;
import com.ssafy.aida.global.exception.ErrorCode;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import javax.imageio.ImageIO;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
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
    private static final int DEFAULT_PAGE = 0;
    private static final int DEFAULT_SIZE = 50;
    private static final int MAX_SIZE = 100;

    private final MnistUserImageRepository mnistUserImageRepository;
    private final MnistImageStorage mnistImageStorage;
    private final MnistImageUrlResolver mnistImageUrlResolver;

    public MnistImageService(
            MnistUserImageRepository mnistUserImageRepository,
            MnistImageStorage mnistImageStorage,
            MnistImageUrlResolver mnistImageUrlResolver
    ) {
        this.mnistUserImageRepository = mnistUserImageRepository;
        this.mnistImageStorage = mnistImageStorage;
        this.mnistImageUrlResolver = mnistImageUrlResolver;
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

    @Transactional(readOnly = true)
    public GetMnistImageListResponse getImages(Long userId, Integer page, Integer size, Integer label) {
        int validatedPage = page == null ? DEFAULT_PAGE : page;
        int validatedSize = size == null ? DEFAULT_SIZE : size;

        validatePage(validatedPage);
        validateSize(validatedSize);
        validateOptionalLabel(label);

        Pageable pageable = PageRequest.of(
                validatedPage,
                validatedSize,
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        Page<MnistUserImage> imagePage = fetchImages(userId, label, pageable);
        List<GetMnistImageListItemResponse> items = imagePage.getContent().stream()
                .map(this::toListItemResponse)
                .toList();

        return new GetMnistImageListResponse(
                items,
                validatedPage,
                validatedSize,
                imagePage.hasNext()
        );
    }

    @Transactional
    public DeleteMnistImageResponse delete(Long userId, Long imageId) {
        MnistUserImage image = mnistUserImageRepository.findByIdAndUserIdAndIsDeletedFalse(imageId, userId)
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND));

        image.softDelete();

        return new DeleteMnistImageResponse(image.getId(), true);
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

    private void validatePage(int page) {
        if (page < 0) {
            throw badRequest();
        }
    }

    private void validateSize(int size) {
        if (size <= 0 || size > MAX_SIZE) {
            throw badRequest();
        }
    }

    private void validateOptionalLabel(Integer label) {
        if (label != null && (label < 0 || label > 9)) {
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

    private Page<MnistUserImage> fetchImages(Long userId, Integer label, Pageable pageable) {
        try {
            if (label == null) {
                return mnistUserImageRepository.findByUserIdAndIsDeletedFalseAndUploadStatus(
                        userId,
                        UploadStatus.COMPLETED,
                        pageable
                );
            }

            return mnistUserImageRepository.findByUserIdAndIsDeletedFalseAndUploadStatusAndLabel(
                    userId,
                    UploadStatus.COMPLETED,
                    label,
                    pageable
            );
        } catch (RuntimeException exception) {
            throw internalServerError();
        }
    }

    private GetMnistImageListItemResponse toListItemResponse(MnistUserImage image) {
        try {
            return new GetMnistImageListItemResponse(
                    image.getId(),
                    image.getLabel(),
                    image.getImageWidth(),
                    image.getImageHeight(),
                    image.getFileSizeBytes(),
                    image.getContentType(),
                    mnistImageUrlResolver.resolve(image),
                    image.getCreatedAt()
            );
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
