package com.ssafy.aida.domain.mnist.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.ssafy.aida.domain.mnist.entity.MnistUserImage;
import com.ssafy.aida.domain.user.entity.User;
import com.ssafy.aida.domain.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.data.domain.PageRequest;

@DataJpaTest
class MnistUserImageRepositoryTest {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MnistUserImageRepository mnistUserImageRepository;

    @Test
    void findByIdAndUserIdAndIsDeletedFalseReturnsOwnedImage() {
        User user = userRepository.saveAndFlush(new User("mnist-image-user-01", "mnist-image-nick-01", "encoded"));
        MnistUserImage image = mnistUserImageRepository.saveAndFlush(new MnistUserImage(
                user.getId(),
                7,
                "mnist/users/1/image-01.png",
                12345L,
                "image/png",
                280,
                280
        ));

        assertThat(mnistUserImageRepository.findByIdAndUserIdAndIsDeletedFalse(image.getId(), user.getId()))
                .isPresent()
                .get()
                .extracting(
                        MnistUserImage::getId,
                        MnistUserImage::getUserId,
                        MnistUserImage::getLabel,
                        MnistUserImage::getUploadStatus
                )
                .containsExactly(
                        image.getId(),
                        user.getId(),
                        7,
                        com.ssafy.aida.domain.mnist.entity.UploadStatus.COMPLETED
                );
    }

    @Test
    void findByIdAndUserIdAndIsDeletedFalseReturnsEmptyForDifferentUser() {
        User owner = userRepository.saveAndFlush(new User("mnist-image-user-01a", "mnist-image-nick-01a", "encoded"));
        User otherUser = userRepository.saveAndFlush(new User("mnist-image-user-01b", "mnist-image-nick-01b", "encoded"));
        MnistUserImage image = mnistUserImageRepository.saveAndFlush(new MnistUserImage(
                owner.getId(),
                7,
                "mnist/users/1/image-01a.png",
                12345L,
                "image/png",
                280,
                280
        ));

        assertThat(mnistUserImageRepository.findByIdAndUserIdAndIsDeletedFalse(image.getId(), otherUser.getId()))
                .isEmpty();
    }

    @Test
    void findByIdAndUserIdAndIsDeletedFalseExcludesSoftDeletedImage() {
        User user = userRepository.saveAndFlush(new User("mnist-image-user-02", "mnist-image-nick-02", "encoded"));
        MnistUserImage image = mnistUserImageRepository.saveAndFlush(new MnistUserImage(
                user.getId(),
                1,
                "mnist/users/2/image-01.png",
                10000L,
                "image/png",
                280,
                280
        ));
        image.softDelete();
        mnistUserImageRepository.saveAndFlush(image);

        assertThat(mnistUserImageRepository.findByIdAndUserIdAndIsDeletedFalse(image.getId(), user.getId()))
                .isEmpty();
    }

    @Test
    void findByUserIdAndUploadStatusAndIsDeletedFalseReturnsOnlyActiveImages() {
        User user = userRepository.saveAndFlush(new User("mnist-image-user-03", "mnist-image-nick-03", "encoded"));
        MnistUserImage active = mnistUserImageRepository.saveAndFlush(new MnistUserImage(
                user.getId(),
                3,
                "mnist/users/3/image-active.png",
                11000L,
                "image/png",
                280,
                280
        ));
        MnistUserImage deleted = mnistUserImageRepository.saveAndFlush(new MnistUserImage(
                user.getId(),
                4,
                "mnist/users/3/image-deleted.png",
                12000L,
                "image/png",
                280,
                280
        ));
        deleted.softDelete();
        mnistUserImageRepository.saveAndFlush(deleted);

        var result = mnistUserImageRepository.findByUserIdAndIsDeletedFalse(
                user.getId(),
                PageRequest.of(0, 10)
        );

        assertThat(result.getContent())
                .extracting(MnistUserImage::getId)
                .containsExactly(active.getId());
    }

    @Test
    void findByUserIdAndLabelAndUploadStatusAndIsDeletedFalseAppliesLabelFilter() {
        User user = userRepository.saveAndFlush(new User("mnist-image-user-04", "mnist-image-nick-04", "encoded"));
        mnistUserImageRepository.saveAndFlush(new MnistUserImage(
                user.getId(),
                2,
                "mnist/users/4/image-label-2.png",
                9000L,
                "image/png",
                280,
                280
        ));
        MnistUserImage target = mnistUserImageRepository.saveAndFlush(new MnistUserImage(
                user.getId(),
                8,
                "mnist/users/4/image-label-8.png",
                9500L,
                "image/png",
                280,
                280
        ));

        var result = mnistUserImageRepository.findByUserIdAndIsDeletedFalse(user.getId(), PageRequest.of(0, 10));

        assertThat(result.getContent())
                .filteredOn(image -> image.getLabel().equals(8))
                .extracting(MnistUserImage::getId)
                .containsExactly(target.getId());
    }
}
