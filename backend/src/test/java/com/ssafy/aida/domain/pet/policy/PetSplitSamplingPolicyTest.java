package com.ssafy.aida.domain.pet.policy;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.ssafy.aida.domain.pet.exception.InvalidPetSplitException;
import com.ssafy.aida.domain.pet.model.PetImageGroupTag;
import com.ssafy.aida.domain.pet.model.PetLabel;
import com.ssafy.aida.domain.pet.model.PetSplit;
import com.ssafy.aida.domain.pet.policy.PetSplitSamplingPolicy.GroupPolicy;
import java.util.List;
import org.junit.jupiter.api.Test;

class PetSplitSamplingPolicyTest {

    private final PetSplitSamplingPolicy policy = new PetSplitSamplingPolicy();

    @Test
    void petSplitFromConvertsPathVariableValues() {
        assertThat(PetSplit.from("train_stage1")).isEqualTo(PetSplit.TRAIN_STAGE1);
        assertThat(PetSplit.from("test")).isEqualTo(PetSplit.TEST);
        assertThat(PetSplit.from("train_stage2")).isEqualTo(PetSplit.TRAIN_STAGE2);
    }

    @Test
    void petSplitFromThrowsExceptionForUnsupportedValue() {
        assertThatThrownBy(() -> PetSplit.from("round1"))
                .isInstanceOf(InvalidPetSplitException.class)
                .hasMessageContaining("round1");
    }

    @Test
    void trainStage1PolicyHasFixedGroupsInOrder() {
        List<GroupPolicy> policies = policy.getPolicies(PetSplit.TRAIN_STAGE1);

        assertThat(policies)
                .containsExactly(
                        new GroupPolicy(PetImageGroupTag.BLACK_CAT, PetLabel.CAT, 10),
                        new GroupPolicy(PetImageGroupTag.WHITE_DOG, PetLabel.DOG, 10)
                );
        assertTotalRequestedCountIs20(policies);
    }

    @Test
    void testPolicyHasFixedGroupsInOrder() {
        List<GroupPolicy> policies = policy.getPolicies(PetSplit.TEST);

        assertThat(policies)
                .containsExactly(
                        new GroupPolicy(PetImageGroupTag.BLACK_CAT, PetLabel.CAT, 3),
                        new GroupPolicy(PetImageGroupTag.WHITE_DOG, PetLabel.DOG, 3),
                        new GroupPolicy(PetImageGroupTag.BLACK_DOG, PetLabel.DOG, 3),
                        new GroupPolicy(PetImageGroupTag.WHITE_CAT, PetLabel.CAT, 3),
                        new GroupPolicy(PetImageGroupTag.OTHER_CAT, PetLabel.CAT, 4),
                        new GroupPolicy(PetImageGroupTag.OTHER_DOG, PetLabel.DOG, 4)
                );
        assertTotalRequestedCountIs20(policies);
    }

    @Test
    void trainStage2PolicyHasFixedGroupsInOrder() {
        List<GroupPolicy> policies = policy.getPolicies(PetSplit.TRAIN_STAGE2);

        assertThat(policies)
                .containsExactly(
                        new GroupPolicy(PetImageGroupTag.WHITE_CAT, PetLabel.CAT, 5),
                        new GroupPolicy(PetImageGroupTag.OTHER_CAT, PetLabel.CAT, 5),
                        new GroupPolicy(PetImageGroupTag.BLACK_DOG, PetLabel.DOG, 5),
                        new GroupPolicy(PetImageGroupTag.OTHER_DOG, PetLabel.DOG, 5)
                );
        assertTotalRequestedCountIs20(policies);
    }

    @Test
    void groupTagAndLabelCombinationsAreConsistent() {
        for (PetSplit split : PetSplit.values()) {
            assertThat(policy.getPolicies(split))
                    .allSatisfy(groupPolicy -> assertThat(groupPolicy.label())
                            .isEqualTo(expectedLabel(groupPolicy.groupTag())));
        }
    }

    private void assertTotalRequestedCountIs20(List<GroupPolicy> policies) {
        int total = policies.stream()
                .mapToInt(GroupPolicy::requestedCount)
                .sum();

        assertThat(total).isEqualTo(20);
    }

    private PetLabel expectedLabel(PetImageGroupTag groupTag) {
        return switch (groupTag) {
            case BLACK_CAT, WHITE_CAT, OTHER_CAT -> PetLabel.CAT;
            case BLACK_DOG, WHITE_DOG, OTHER_DOG -> PetLabel.DOG;
        };
    }
}
