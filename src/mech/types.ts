export type Vec2 = { x: number; y: number };

export type Joint = {
  id: string;
  type: 'revolute' | 'fixed';
  pos: Vec2;
  ground?: boolean;
};

export type Link = {
  id: string;
  joints: [string, string];
  color?: string;
};

export type Driver = {
  id: string;
  jointId: string;
  rpm: number;
};

export type Mechanism = {
  id: string;
  name: string;
  joints: Joint[];
  links: Link[];
  drivers: Driver[];
};

export type SimulationState = {
  time: number;
  positions: Map<string, Vec2>;
  velocities: Map<string, Vec2>;
  accelerations: Map<string, Vec2>;
};

export type AnalysisData = {
  time: number[];
  angles: Map<string, number[]>;
  positions: Map<string, Vec2[]>;
  velocities: Map<string, Vec2[]>;
  accelerations: Map<string, Vec2[]>;
};