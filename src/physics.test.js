// Prueba de la física (Rapier): un residuo que cae con amortiguación se apoya sobre el suelo
import { describe, it, expect } from 'vitest'
import RAPIER from '@dimforge/rapier3d-compat'

describe('Física', () => {
  it('un cuerpo dinámico se hunde despacio y queda apoyado sobre el suelo', async () => {
    await RAPIER.init()
    const world = new RAPIER.World({ x: 0, y: -2.5, z: 0 })
    world.createCollider(RAPIER.ColliderDesc.cuboid(50, 0.5, 50).setTranslation(0, -0.5, 0)) // suelo con la cara superior en y = 0
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 5, 0).setLinearDamping(2.2))
    world.createCollider(RAPIER.ColliderDesc.cuboid(0.2, 0.2, 0.6).setTranslation(0, 0.2, 0), body)
    let maxSpeed = 0
    for (let i = 0; i < 600; i++) { world.step(); maxSpeed = Math.max(maxSpeed, Math.abs(body.linvel().y)) }
    expect(maxSpeed).toBeLessThan(1.5) // el agua frena la caída
    expect(body.translation().y).toBeLessThan(0.1) // llegó al suelo
    expect(body.translation().y).toBeGreaterThan(-0.1) // sin atravesarlo
  })
  it('la esfera del jugador no atraviesa una pared', async () => {
    await RAPIER.init()
    const world = new RAPIER.World({ x: 0, y: 0, z: 0 })
    world.createCollider(RAPIER.ColliderDesc.cuboid(1, 20, 50).setTranslation(41, 8, 0))
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 2, 0).setGravityScale(0).lockRotations())
    world.createCollider(RAPIER.ColliderDesc.ball(0.5), body)
    for (let i = 0; i < 400; i++) { body.setLinvel({ x: 8, y: 0, z: 0 }, true); world.step() }
    expect(body.translation().x).toBeLessThan(40) // se detiene antes de la pared
  })
})
