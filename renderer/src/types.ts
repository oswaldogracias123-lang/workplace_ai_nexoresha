export interface WordTiming {
  word: string;
  start: number;
  end: number;
  probability?: number;
}

export interface ProtectedFaceZone {
  cx: number;
  cy: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SceneVisual {
  type: string;
  concept?: string;
  style?: string;
  placement?: string;
  values?: string[];
  density?: string;
}

export interface ScenePlan {
  scene_id: string;
  start: number;
  end: number;
  duration: number;
  type: string;
  spoken_content: string;
  creative_direction: string;
  clean_breathing_room: boolean;
  camera: {
    movement: string;
    zoom_range: [number, number];
  };
  typography: {
    preset: string;
    text: string;
    emphasis: string[];
    words: WordTiming[];
    anchor: string;
    protected_face_zone: ProtectedFaceZone;
    colors: {
      bg: string;
      primary: string;
      accent: string;
      secondary: string;
    };
  };
  visuals: SceneVisual[];
  sound: {
    effects: string[];
  };
  transition: string;
}

export interface EditingPlan {
  schema_version: string;
  project_id: string;
  source_video: string;
  video_src?: string;
  duration: number;
  output_spec: {
    width: number;
    height: number;
    fps: number;
    codec: string;
    aspect_ratio: string;
  };
  creative_profile: {
    id: string;
    name: string;
    palette: {
      bg: string;
      primary: string;
      accent: string;
      secondary: string;
    };
    particles: string;
  };
  face_protection: ProtectedFaceZone;
  recommended_crop: {
    target_aspect: string;
    focus_x: number;
    focus_y: number;
    strategy: string;
  };
  scenes: ScenePlan[];
}
