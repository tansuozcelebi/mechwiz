import { Vec2, Mechanism, Joint, Link, SimulationState } from './types';

/**
 * Calculate intersection points of two circles
 * @param c1 Center of first circle
 * @param r1 Radius of first circle
 * @param c2 Center of second circle
 * @param r2 Radius of second circle
 * @param chooseHigh Whether to choose the higher intersection point
 * @returns Intersection point or null if no intersection
 */
export function circleIntersect(
  c1: Vec2, 
  r1: number, 
  c2: Vec2, 
  r2: number, 
  chooseHigh: boolean = true
): Vec2 | null {
  const dx = c2.x - c1.x;
  const dy = c2.y - c1.y;
  const d = Math.hypot(dx, dy);
  
  // Check if circles intersect
  if (d > r1 + r2 || d < Math.abs(r1 - r2) || d === 0) {
    return null;
  }
  
  // Calculate intersection points
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(r1 * r1 - a * a, 0));
  
  const xm = c1.x + (a * dx) / d;
  const ym = c1.y + (a * dy) / d;
  
  const rx = -dy * (h / d);
  const ry = dx * (h / d);
  
  return {
    x: xm + (chooseHigh ? rx : -rx),
    y: ym + (chooseHigh ? ry : -ry)
  };
}

/**
 * Calculate distance between two points
 */
export function distance(p1: Vec2, p2: Vec2): number {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}

/**
 * Calculate angle between two points (from p1 to p2)
 */
export function angle(p1: Vec2, p2: Vec2): number {
  return Math.atan2(p2.y - p1.y, p2.x - p1.x);
}

/**
 * Rotate a point around another point by a given angle
 */
export function rotatePoint(point: Vec2, center: Vec2, angleRad: number): Vec2 {
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  
  return {
    x: center.x + dx * cos - dy * sin,
    y: center.y + dx * sin + dy * cos
  };
}

/**
 * Solve a 4-bar linkage mechanism
 * @param mechanism The mechanism to solve
 * @param inputAngle The input angle in radians
 * @returns Updated positions of all joints
 */
export function solve4BarLinkage(mechanism: Mechanism, inputAngle: number): Map<string, Vec2> {
  const positions = new Map<string, Vec2>();
  
  // Initialize ground joints
  mechanism.joints.forEach(joint => {
    if (joint.ground) {
      positions.set(joint.id, { ...joint.pos });
    }
  });
  
  // Find the 4-bar linkage (assumes standard ABCD configuration)
  const joints = mechanism.joints;
  const links = mechanism.links;
  
  if (joints.length !== 4 || links.length !== 4) {
    // Not a proper 4-bar linkage, just return original positions
    joints.forEach(joint => {
      positions.set(joint.id, { ...joint.pos });
    });
    return positions;
  }
  
  // Identify ground joints and moving joints
  const groundJoints = joints.filter(j => j.ground);
  const movingJoints = joints.filter(j => !j.ground);
  
  if (groundJoints.length !== 2 || movingJoints.length !== 2) {
    // Invalid configuration
    joints.forEach(joint => {
      positions.set(joint.id, { ...joint.pos });
    });
    return positions;
  }
  
  // For a standard 4-bar: A and D are ground, B and C are moving
  const A = groundJoints[0];
  const D = groundJoints[1];
  const B = movingJoints[0];
  const C = movingJoints[1];
  
  // Get link lengths
  const findLink = (j1: string, j2: string) => 
    links.find(l => 
      (l.joints[0] === j1 && l.joints[1] === j2) || 
      (l.joints[0] === j2 && l.joints[1] === j1)
    );
  
  const linkAB = findLink(A.id, B.id);
  const linkBC = findLink(B.id, C.id);
  const linkCD = findLink(C.id, D.id);
  const linkDA = findLink(D.id, A.id); // Ground link
  
  if (!linkAB || !linkBC || !linkCD || !linkDA) {
    // Links not properly connected
    joints.forEach(joint => {
      positions.set(joint.id, { ...joint.pos });
    });
    return positions;
  }
  
  // Calculate link lengths from initial positions
  const LAB = distance(A.pos, B.pos);
  const LBC = distance(B.pos, C.pos);
  const LCD = distance(C.pos, D.pos);
  const LDA = distance(D.pos, A.pos);
  
  // Position A and D (ground joints)
  const posA = positions.get(A.id)!;
  const posD = positions.get(D.id)!;
  
  // Calculate position of B based on input angle
  const posB: Vec2 = {
    x: posA.x + LAB * Math.cos(inputAngle),
    y: posA.y + LAB * Math.sin(inputAngle)
  };
  positions.set(B.id, posB);
  
  // Calculate position of C using circle intersection
  const posC = circleIntersect(posB, LBC, posD, LCD, true);
  
  if (posC) {
    positions.set(C.id, posC);
  } else {
    // Fallback to original position if no solution
    positions.set(C.id, { ...C.pos });
  }
  
  return positions;
}

/**
 * Calculate velocities using numerical differentiation
 */
export function calculateVelocities(
  prevPositions: Map<string, Vec2>,
  currentPositions: Map<string, Vec2>,
  deltaTime: number
): Map<string, Vec2> {
  const velocities = new Map<string, Vec2>();
  
  currentPositions.forEach((currentPos, jointId) => {
    const prevPos = prevPositions.get(jointId);
    if (prevPos && deltaTime > 0) {
      velocities.set(jointId, {
        x: (currentPos.x - prevPos.x) / deltaTime,
        y: (currentPos.y - prevPos.y) / deltaTime
      });
    } else {
      velocities.set(jointId, { x: 0, y: 0 });
    }
  });
  
  return velocities;
}

/**
 * Calculate accelerations using numerical differentiation
 */
export function calculateAccelerations(
  prevVelocities: Map<string, Vec2>,
  currentVelocities: Map<string, Vec2>,
  deltaTime: number
): Map<string, Vec2> {
  const accelerations = new Map<string, Vec2>();
  
  currentVelocities.forEach((currentVel, jointId) => {
    const prevVel = prevVelocities.get(jointId);
    if (prevVel && deltaTime > 0) {
      accelerations.set(jointId, {
        x: (currentVel.x - prevVel.x) / deltaTime,
        y: (currentVel.y - prevVel.y) / deltaTime
      });
    } else {
      accelerations.set(jointId, { x: 0, y: 0 });
    }
  });
  
  return accelerations;
}

/**
 * Solve mechanism for a given time
 */
export function solveMechanism(mechanism: Mechanism, time: number): SimulationState {
  if (!mechanism.drivers || mechanism.drivers.length === 0) {
    // No drivers, return static positions
    const positions = new Map<string, Vec2>();
    mechanism.joints.forEach(joint => {
      positions.set(joint.id, { ...joint.pos });
    });
    
    return {
      time,
      positions,
      velocities: new Map(),
      accelerations: new Map()
    };
  }
  
  // Get the first driver (for now, only support single driver)
  const driver = mechanism.drivers[0];
  const inputAngle = (driver.rpm * 2 * Math.PI * time) / 60; // Convert RPM to rad/s
  
  // Solve the mechanism
  const positions = solve4BarLinkage(mechanism, inputAngle);
  
  return {
    time,
    positions,
    velocities: new Map(), // Will be calculated by the animation system
    accelerations: new Map()
  };
}