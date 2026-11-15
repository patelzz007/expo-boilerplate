// What Metro gives for a bundled file: its asset id, for `Image.resolveAssetSource`.
declare module "*.webp" {
  const asset: number;
  export default asset;
}

declare module "*.pdf" {
  const asset: number;
  export default asset;
}
