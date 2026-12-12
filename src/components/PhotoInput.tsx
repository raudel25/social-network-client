import { useMutation } from "@tanstack/react-query";
import { forwardRef, useImperativeHandle, useRef, type ChangeEvent } from "react";
import { enqueueSnackbar } from "notistack";
import { PHOTO_TYPES, uploadPhoto, validatePhoto } from "@/lib/photo";

export interface PhotoInputHandle {
  open: () => void;
}

interface PhotoInputProps {
  onUploaded: (id: number) => void;
  onUploadingChange?: (uploading: boolean) => void;
}

// A hidden file input that uploads the chosen photo. Open it with `ref.open()`
// from any button.
export const PhotoInput = forwardRef<PhotoInputHandle, PhotoInputProps>(function PhotoInput(
  { onUploaded, onUploadingChange },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  const upload = useMutation({
    mutationFn: uploadPhoto,
    onMutate: () => onUploadingChange?.(true),
    onSettled: () => onUploadingChange?.(false),
    onSuccess: onUploaded,
  });

  useImperativeHandle(ref, () => ({ open: () => input.current?.click() }));

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Choosing the same file again must fire `change` again.
    event.target.value = "";
    if (!file) return;

    const problem = validatePhoto(file);
    if (problem) {
      enqueueSnackbar(problem, { variant: "error" });
      return;
    }
    upload.mutate(file);
  };

  return (
    <input ref={input} type="file" accept={PHOTO_TYPES.join(",")} hidden onChange={handleChange} />
  );
});
