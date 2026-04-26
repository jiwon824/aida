package com.ssafy.aida.domain.mnist.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.ssafy.aida.domain.mnist.dto.DeleteMnistImageResponse;
import com.ssafy.aida.domain.mnist.dto.GetMnistImageListResponse;
import com.ssafy.aida.domain.mnist.dto.SaveMnistImageResponse;
import com.ssafy.aida.domain.mnist.entity.MnistUserImage;
import com.ssafy.aida.domain.mnist.entity.UploadStatus;
import com.ssafy.aida.domain.mnist.repository.MnistUserImageRepository;
import com.ssafy.aida.global.exception.BusinessException;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class MnistImageServiceTest {

    @Mock
    private MnistUserImageRepository mnistUserImageRepository;

    @Mock
    private MnistImageStorage mnistImageStorage;

    @Mock
    private MnistImageUrlResolver mnistImageUrlResolver;

    @Test
    void saveStoresCompletedImageWhenRequestIsValid() throws Exception {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );
        MockMultipartFile image = pngFile("image", "digit.png", 280, 280);

        given(mnistImageStorage.upload(2L, image)).willReturn("mnist/2/test-key.png");
        given(mnistUserImageRepository.save(any(MnistUserImage.class))).willAnswer(invocation -> {
            MnistUserImage saved = invocation.getArgument(0);
            ReflectionTestUtils.setField(saved, "id", 10L);
            ReflectionTestUtils.setField(saved, "createdAt", LocalDateTime.of(2026, 4, 25, 17, 32, 0));
            ReflectionTestUtils.setField(saved, "updatedAt", LocalDateTime.of(2026, 4, 25, 17, 32, 0));
            return saved;
        });

        SaveMnistImageResponse response = mnistImageService.save(2L, image, 7);

        assertThat(response.imageId()).isEqualTo(10L);
        assertThat(response.label()).isEqualTo(7);
        assertThat(response.uploadStatus()).isEqualTo("COMPLETED");
        assertThat(response.createdAt()).isNotNull();

        ArgumentCaptor<MnistUserImage> captor = ArgumentCaptor.forClass(MnistUserImage.class);
        verify(mnistUserImageRepository).save(captor.capture());
        MnistUserImage saved = captor.getValue();
        assertThat(saved.getUserId()).isEqualTo(2L);
        assertThat(saved.getLabel()).isEqualTo(7);
        assertThat(saved.getS3Key()).isEqualTo("mnist/2/test-key.png");
        assertThat(saved.getFileSizeBytes()).isEqualTo(image.getSize());
        assertThat(saved.getContentType()).isEqualTo("image/png");
        assertThat(saved.getImageWidth()).isEqualTo(280);
        assertThat(saved.getImageHeight()).isEqualTo(280);
    }

    @Test
    void saveThrowsBadRequestWhenLabelIsOutOfRange() throws Exception {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );
        MockMultipartFile image = pngFile("image", "digit.png", 280, 280);

        assertThatThrownBy(() -> mnistImageService.save(2L, image, 10))
                .isInstanceOf(BusinessException.class)
                .satisfies(exception -> {
                    BusinessException businessException = (BusinessException) exception;
                    assertThat(businessException.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST);
                    assertThat(businessException.getMessage()).isEqualTo("잘못된 요청입니다.");
                });

        verify(mnistImageStorage, never()).upload(any(), any());
        verify(mnistUserImageRepository, never()).save(any());
    }

    @Test
    void saveThrowsBadRequestWhenContentTypeIsInvalid() throws Exception {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );
        MockMultipartFile image = new MockMultipartFile(
                "image",
                "digit.png",
                "application/octet-stream",
                pngBytes(280, 280)
        );

        assertThatThrownBy(() -> mnistImageService.save(2L, image, 7))
                .isInstanceOf(BusinessException.class)
                .satisfies(exception -> assertThat(((BusinessException) exception).getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));

        verify(mnistImageStorage, never()).upload(any(), any());
        verify(mnistUserImageRepository, never()).save(any());
    }

    @Test
    void saveThrowsBadRequestWhenFileSizeExceedsLimit() {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );
        byte[] largeBytes = new byte[(2 * 1024 * 1024) + 1];
        MockMultipartFile image = new MockMultipartFile("image", "digit.png", "image/png", largeBytes);

        assertThatThrownBy(() -> mnistImageService.save(2L, image, 7))
                .isInstanceOf(BusinessException.class)
                .satisfies(exception -> assertThat(((BusinessException) exception).getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));

        verify(mnistImageStorage, never()).upload(any(), any());
        verify(mnistUserImageRepository, never()).save(any());
    }

    @Test
    void saveThrowsBadRequestWhenImageIsNotReadable() {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );
        MockMultipartFile image = new MockMultipartFile("image", "digit.png", "image/png", "not-an-image".getBytes());

        assertThatThrownBy(() -> mnistImageService.save(2L, image, 7))
                .isInstanceOf(BusinessException.class)
                .satisfies(exception -> assertThat(((BusinessException) exception).getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));

        verify(mnistImageStorage, never()).upload(any(), any());
        verify(mnistUserImageRepository, never()).save(any());
    }

    @Test
    void saveThrowsBadRequestWhenImageSizeIsNot280By280() throws Exception {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );
        MockMultipartFile image = pngFile("image", "digit.png", 100, 280);

        assertThatThrownBy(() -> mnistImageService.save(2L, image, 7))
                .isInstanceOf(BusinessException.class)
                .satisfies(exception -> assertThat(((BusinessException) exception).getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));

        verify(mnistImageStorage, never()).upload(any(), any());
        verify(mnistUserImageRepository, never()).save(any());
    }

    @Test
    void saveThrowsInternalServerErrorWhenS3UploadFails() throws Exception {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );
        MockMultipartFile image = pngFile("image", "digit.png", 280, 280);

        given(mnistImageStorage.upload(eq(2L), eq(image))).willThrow(new IllegalStateException("s3 failed"));

        assertThatThrownBy(() -> mnistImageService.save(2L, image, 7))
                .isInstanceOf(BusinessException.class)
                .satisfies(exception -> {
                    BusinessException businessException = (BusinessException) exception;
                    assertThat(businessException.getStatus()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
                    assertThat(businessException.getMessage()).isEqualTo("서버 오류가 발생했습니다.");
                });

        verify(mnistUserImageRepository, never()).save(any());
    }

    @Test
    void getImagesReturnsPagedImagesForOwner() {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );
        MnistUserImage image = new MnistUserImage(2L, 7, "mnist/2/test-key.png", 12345L, "image/png", 280, 280);
        ReflectionTestUtils.setField(image, "id", 10L);
        ReflectionTestUtils.setField(image, "createdAt", LocalDateTime.of(2026, 4, 25, 18, 6, 0));
        ReflectionTestUtils.setField(image, "updatedAt", LocalDateTime.of(2026, 4, 25, 18, 6, 0));
        ReflectionTestUtils.setField(image, "uploadStatus", UploadStatus.COMPLETED);

        given(mnistUserImageRepository.findByUserIdAndIsDeletedFalseAndUploadStatus(
                eq(2L),
                eq(UploadStatus.COMPLETED),
                any(Pageable.class)
        )).willReturn(new PageImpl<>(List.of(image), PageRequest.of(0, 50), 1));
        given(mnistImageUrlResolver.resolve(image)).willReturn("https://example.com/presigned.png");

        GetMnistImageListResponse response = mnistImageService.getImages(2L, null, null, null);

        assertThat(response.page()).isEqualTo(0);
        assertThat(response.size()).isEqualTo(50);
        assertThat(response.hasNext()).isFalse();
        assertThat(response.items()).hasSize(1);
        assertThat(response.items().getFirst().imageUrl()).isEqualTo("https://example.com/presigned.png");
    }

    @Test
    void getImagesAppliesLabelFilter() {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );
        MnistUserImage image = new MnistUserImage(2L, 8, "mnist/2/test-key.png", 12345L, "image/png", 280, 280);
        ReflectionTestUtils.setField(image, "id", 11L);
        ReflectionTestUtils.setField(image, "createdAt", LocalDateTime.of(2026, 4, 25, 18, 7, 0));
        ReflectionTestUtils.setField(image, "updatedAt", LocalDateTime.of(2026, 4, 25, 18, 7, 0));
        ReflectionTestUtils.setField(image, "uploadStatus", UploadStatus.COMPLETED);

        given(mnistUserImageRepository.findByUserIdAndIsDeletedFalseAndUploadStatusAndLabel(
                eq(2L),
                eq(UploadStatus.COMPLETED),
                eq(8),
                any(Pageable.class)
        )).willReturn(new PageImpl<>(List.of(image), PageRequest.of(0, 20), 1));
        given(mnistImageUrlResolver.resolve(image)).willReturn("https://example.com/presigned-8.png");

        GetMnistImageListResponse response = mnistImageService.getImages(2L, 0, 20, 8);

        assertThat(response.items()).hasSize(1);
        assertThat(response.items().getFirst().label()).isEqualTo(8);
    }

    @Test
    void getImagesThrowsBadRequestWhenSizeExceedsLimit() {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );

        assertThatThrownBy(() -> mnistImageService.getImages(2L, 0, 101, null))
                .isInstanceOf(BusinessException.class)
                .satisfies(exception -> assertThat(((BusinessException) exception).getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));
    }

    @Test
    void getImagesThrowsBadRequestWhenPageIsNegative() {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );

        assertThatThrownBy(() -> mnistImageService.getImages(2L, -1, 50, null))
                .isInstanceOf(BusinessException.class)
                .satisfies(exception -> assertThat(((BusinessException) exception).getStatus()).isEqualTo(HttpStatus.BAD_REQUEST));
    }

    @Test
    void getImagesThrowsInternalServerErrorWhenImageUrlGenerationFails() {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );
        MnistUserImage image = new MnistUserImage(2L, 7, "mnist/2/test-key.png", 12345L, "image/png", 280, 280);
        ReflectionTestUtils.setField(image, "id", 10L);
        ReflectionTestUtils.setField(image, "createdAt", LocalDateTime.of(2026, 4, 25, 18, 6, 0));
        ReflectionTestUtils.setField(image, "updatedAt", LocalDateTime.of(2026, 4, 25, 18, 6, 0));
        ReflectionTestUtils.setField(image, "uploadStatus", UploadStatus.COMPLETED);

        given(mnistUserImageRepository.findByUserIdAndIsDeletedFalseAndUploadStatus(
                eq(2L),
                eq(UploadStatus.COMPLETED),
                any(Pageable.class)
        )).willReturn(new PageImpl<>(List.of(image), PageRequest.of(0, 50), 1));
        given(mnistImageUrlResolver.resolve(image)).willThrow(new IllegalStateException("resolver failed"));

        assertThatThrownBy(() -> mnistImageService.getImages(2L, null, null, null))
                .isInstanceOf(BusinessException.class)
                .satisfies(exception -> assertThat(((BusinessException) exception).getStatus()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR));
    }

    @Test
    void deleteSoftDeletesImageOwnedByUser() {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );
        MnistUserImage image = new MnistUserImage(2L, 7, "mnist/2/test-key.png", 12345L, "image/png", 280, 280);
        ReflectionTestUtils.setField(image, "id", 15L);

        given(mnistUserImageRepository.findByIdAndUserIdAndIsDeletedFalse(15L, 2L))
                .willReturn(Optional.of(image));

        DeleteMnistImageResponse response = mnistImageService.delete(2L, 15L);

        assertThat(response.imageId()).isEqualTo(15L);
        assertThat(response.deleted()).isTrue();
        assertThat(image.isDeleted()).isTrue();
        assertThat(image.getDeletedAt()).isNotNull();
    }

    @Test
    void deleteThrowsNotFoundWhenImageOwnedByAnotherUser() {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );

        given(mnistUserImageRepository.findByIdAndUserIdAndIsDeletedFalse(15L, 2L))
                .willReturn(Optional.empty());

        assertThatThrownBy(() -> mnistImageService.delete(2L, 15L))
                .isInstanceOf(BusinessException.class)
                .satisfies(exception -> {
                    BusinessException businessException = (BusinessException) exception;
                    assertThat(businessException.getStatus()).isEqualTo(HttpStatus.NOT_FOUND);
                    assertThat(businessException.getMessage()).isEqualTo("대상을 찾을 수 없습니다.");
                });
    }

    @Test
    void deleteThrowsNotFoundWhenImageAlreadyDeleted() {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );

        given(mnistUserImageRepository.findByIdAndUserIdAndIsDeletedFalse(15L, 2L))
                .willReturn(Optional.empty());

        assertThatThrownBy(() -> mnistImageService.delete(2L, 15L))
                .isInstanceOf(BusinessException.class)
                .satisfies(exception -> assertThat(((BusinessException) exception).getStatus()).isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    void deleteThrowsNotFoundWhenImageDoesNotExist() {
        MnistImageService mnistImageService = new MnistImageService(
                mnistUserImageRepository,
                mnistImageStorage,
                mnistImageUrlResolver
        );

        given(mnistUserImageRepository.findByIdAndUserIdAndIsDeletedFalse(99L, 2L))
                .willReturn(Optional.empty());

        assertThatThrownBy(() -> mnistImageService.delete(2L, 99L))
                .isInstanceOf(BusinessException.class)
                .satisfies(exception -> assertThat(((BusinessException) exception).getStatus()).isEqualTo(HttpStatus.NOT_FOUND));
    }

    private MockMultipartFile pngFile(String name, String filename, int width, int height) throws IOException {
        return new MockMultipartFile(name, filename, "image/png", pngBytes(width, height));
    }

    private byte[] pngBytes(int width, int height) throws IOException {
        BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_INT_ARGB);
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        ImageIO.write(image, "png", outputStream);
        return outputStream.toByteArray();
    }
}
