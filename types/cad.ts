export interface Transform {
  position: [number, number, number]
  rotation_matrix: number[][]
}

export interface TransformData {
  [key: string]: Transform
}

export interface CADPart {
  id: string
  name: string
  url: string
  transform: Transform
  visible: boolean
  selected: boolean
}

export interface ViewMode {
  wireframe: boolean
  transparent: boolean
  solid: boolean
}

export interface CrossSection {
  enabled: boolean
  plane: "x" | "y" | "z"
  position: number
}
