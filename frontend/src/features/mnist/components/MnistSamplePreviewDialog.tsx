import { SampleThumbnail } from '@/features/mnist/components/MnistSampleGallery'
import type { MnistSample } from '@/features/mnist/types'

type MnistSamplePreviewDialogProps = {
  sample: MnistSample
  onClose: () => void
  onEdit: (sample: MnistSample) => void
  onDelete: (sample: MnistSample) => void
}

export default function MnistSamplePreviewDialog({
  sample,
  onClose,
  onEdit,
  onDelete,
}: MnistSamplePreviewDialogProps) {
  return (
    <div className="mnist-dialog-backdrop" role="presentation">
      <div className="mnist-dialog mnist-sample-preview" role="dialog" aria-modal="true">
        <div className="mnist-panel-head">
          <div>
            <h2>숫자 {sample.label} 손글씨</h2>
          </div>
          <span className="mnist-badge">미리보기</span>
        </div>

        <div className="mnist-sample-preview-canvas">
          <SampleThumbnail sample={sample} size={224} />
        </div>

        <div className="mnist-sample-preview-actions">
          <button
            type="button"
            className="mnist-sample-preview-action is-close"
            onClick={onClose}
          >
            닫기
          </button>
          <button
            type="button"
            className="mnist-sample-preview-action is-edit"
            onClick={() => onEdit(sample)}
          >
            수정
          </button>
          <button
            type="button"
            className="mnist-sample-preview-action is-delete"
            onClick={() => onDelete(sample)}
          >
            삭제
          </button>
        </div>
      </div>
    </div>
  )
}
