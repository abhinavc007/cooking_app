import { useEffect, useState } from 'react';
import './RecipeImage.css';

export const LOCAL_RECIPE_FALLBACK = '/sambar_recipe.png';

export default function RecipeImage({
  src,
  alt,
  className = '',
  source = '',
  loading = 'lazy',
  onLoad,
  onError,
  ...imageProps
}) {
  const [currentSrc, setCurrentSrc] = useState(src || LOCAL_RECIPE_FALLBACK);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setCurrentSrc(src || LOCAL_RECIPE_FALLBACK);
    setIsLoaded(false);
  }, [src]);

  const handleLoad = (event) => {
    setIsLoaded(true);
    onLoad?.(event);
  };

  const handleError = (event) => {
    onError?.(event);
    if (currentSrc !== LOCAL_RECIPE_FALLBACK) {
      setCurrentSrc(LOCAL_RECIPE_FALLBACK);
      setIsLoaded(false);
    } else {
      setIsLoaded(true);
    }
  };

  return (
    <img
      {...imageProps}
      src={currentSrc}
      alt={alt}
      className={`${className} recipe-photo ${isLoaded ? 'is-loaded' : 'is-loading'}`.trim()}
      loading={loading}
      decoding="async"
      data-image-source={source || undefined}
      onLoad={handleLoad}
      onError={handleError}
    />
  );
}
