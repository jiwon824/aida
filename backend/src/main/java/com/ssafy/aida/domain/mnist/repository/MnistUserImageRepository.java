package com.ssafy.aida.domain.mnist.repository;

import com.ssafy.aida.domain.mnist.entity.MnistUserImage;
import com.ssafy.aida.domain.mnist.entity.UploadStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MnistUserImageRepository extends JpaRepository<MnistUserImage, Long> {

    Optional<MnistUserImage> findByIdAndUserIdAndIsDeletedFalse(Long id, Long userId);

    List<MnistUserImage> findAllByUserIdAndIsDeletedFalse(Long userId);

    long countByUserIdAndIsDeletedFalse(Long userId);

    Page<MnistUserImage> findByUserIdAndIsDeletedFalse(Long userId, Pageable pageable);

    Page<MnistUserImage> findByUserIdAndIsDeletedFalseAndUploadStatus(
            Long userId,
            UploadStatus uploadStatus,
            Pageable pageable
    );

    Page<MnistUserImage> findByUserIdAndIsDeletedFalseAndUploadStatusAndLabel(
            Long userId,
            UploadStatus uploadStatus,
            Integer label,
            Pageable pageable
    );
}
