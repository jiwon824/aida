package com.ssafy.aida.domain.pet.policy;

import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetLabel;
import com.ssafy.aida.domain.pet.model.PetSplit;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class PetSplitSamplingPolicy {

    public List<GroupPolicy> getPolicies(PetSplit split) {
        return switch (split) {
            case TRAIN_STAGE1 -> List.of(
                    new GroupPolicy(PetImageGroupTag.BLACK_CAT, PetLabel.CAT, 10),
                    new GroupPolicy(PetImageGroupTag.WHITE_DOG, PetLabel.DOG, 10)
            );
            case TEST -> List.of(
                    new GroupPolicy(PetImageGroupTag.BLACK_CAT, PetLabel.CAT, 3),
                    new GroupPolicy(PetImageGroupTag.WHITE_DOG, PetLabel.DOG, 3),
                    new GroupPolicy(PetImageGroupTag.BLACK_DOG, PetLabel.DOG, 3),
                    new GroupPolicy(PetImageGroupTag.WHITE_CAT, PetLabel.CAT, 3),
                    new GroupPolicy(PetImageGroupTag.OTHER_CAT, PetLabel.CAT, 4),
                    new GroupPolicy(PetImageGroupTag.OTHER_DOG, PetLabel.DOG, 4)
            );
            case TRAIN_STAGE2 -> List.of(
                    new GroupPolicy(PetImageGroupTag.WHITE_CAT, PetLabel.CAT, 5),
                    new GroupPolicy(PetImageGroupTag.OTHER_CAT, PetLabel.CAT, 5),
                    new GroupPolicy(PetImageGroupTag.BLACK_DOG, PetLabel.DOG, 5),
                    new GroupPolicy(PetImageGroupTag.OTHER_DOG, PetLabel.DOG, 5)
            );
        };
    }

    public record GroupPolicy(
            PetImageGroupTag groupTag,
            PetLabel label,
            int requestedCount
    ) {
    }
}
