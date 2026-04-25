package com.ssafy.aida.domain.mnist.repository;

import com.ssafy.aida.domain.mnist.entity.MnistUserImage;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MnistUserImageRepository extends JpaRepository<MnistUserImage, Long> {

    Optional<MnistUserImage> findByIdAndUserIdAndIsDeletedFalse(Long id, Long userId);

    Page<MnistUserImage> findByUserIdAndIsDeletedFalse(Long userId, Pageable pageable);
}
