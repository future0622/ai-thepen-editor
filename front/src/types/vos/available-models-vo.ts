export type AvailableModelVO = {
  model_type: "loras";
  model_id: string;
  display_name: string;
  file_name: string;
  params: {
    title: string;
    artist: string;
    checkpoint_file_name: string;
    trigger_words: string; /// csv
    model_order: number;
    artist_order: number;
    title_order: number;
    feature_tags: string[]; // 特徴タグ
    color_palette: string[]; // カラーパレット
    painting: boolean; // 着彩モデルかどうか
  };
};
