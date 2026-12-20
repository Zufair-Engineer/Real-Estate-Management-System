const avatarSize = 512;

export const createCroppedAvatar = (imageUrl, pixelCrop) =>
  new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = avatarSize;
        canvas.height = avatarSize;
        const context = canvas.getContext("2d");

        if (!context) {
          reject(new Error("Your browser could not prepare the cropped image."));
          return;
        }

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, avatarSize, avatarSize);
        context.drawImage(
          image,
          pixelCrop.x,
          pixelCrop.y,
          pixelCrop.width,
          pixelCrop.height,
          0,
          0,
          avatarSize,
          avatarSize
        );

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error("Your browser could not create the cropped image."));
            }
          },
          "image/jpeg",
          0.9
        );
      } catch (error) {
        reject(error);
      }
    };

    image.onerror = () => reject(new Error("The selected image could not be loaded."));
    image.src = imageUrl;
  });
