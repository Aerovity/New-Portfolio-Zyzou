import * as THREE from "three";
import { WorkTimelinePoint } from "../types";

export const WORK_TIMELINE: WorkTimelinePoint[] = [
  {
    point: new THREE.Vector3(0, 0, 0),
    year: '2023',
    title: 'Royal Holloway',
    subtitle: 'CS & AI Student',
    position: 'right',
  },
  {
    point: new THREE.Vector3(-4, -2, -3),
    year: '2024',
    title: 'MetaSahra',
    subtitle: 'AI Engineer',
    position: 'left',
  },
  {
    point: new THREE.Vector3(-3, -1, -6),
    year: '2025',
    title: 'Nordlys Labs',
    subtitle: 'Head of Operations',
    position: 'left',
  },
  {
    point: new THREE.Vector3(0, -1, -9),
    year: new Date().toLocaleDateString('default', { year: 'numeric' }),
    title: 'Thrad',
    subtitle: 'Forward Deployed AI Engineer',
    position: 'right',
  },
  {
    point: new THREE.Vector3(1, 1, -12),
    year: new Date().toLocaleDateString('default', { year: 'numeric' }),
    title: '?',
    subtitle: '???',
    position: 'right',
  }
]
