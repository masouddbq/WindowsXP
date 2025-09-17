import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import GUI from 'lil-gui'
import gsap from 'gsap'
import { RectAreaLightHelper } from 'three/examples/jsm/helpers/RectAreaLightHelper.js'




let sc = new THREE.Scene()

// let aml = new THREE.AmbientLight(0xffffff,1)

// let directLight = new THREE.DirectionalLight("white",1)
// let directHelper = new THREE.DirectionalLightHelper(directLight)
// directLight.position.set(1,8,1)

let pointLight = new THREE.PointLight("white",10)
pointLight.position.set(0,2,0)

// let hemisphereLight = new THREE.HemisphereLight("red",'white',3)
// let hemisphereHelper = new THREE.HemisphereLightHelper(hemisphereLight)
// hemisphereLight.position.set(0,1,0)

// let spotLight = new THREE.SpotLight("cyan",1.5,10,Math.PI * 0.5,0.25,1)
// spotLight.position.set(1,0,5)

// let rectAreaLight = new THREE.RectAreaLight("white",6,6,3)
// rectAreaLight.position.set(0,0,2)
// rectAreaLight.lookAt(new THREE.Vector3())
// let rectHelper = new RectAreaLightHelper(rectAreaLight)
// sc.add(rectAreaLight,rectHelper) 

let Box1 = new THREE.Mesh(
    new THREE.BoxGeometry(10,10),
    new THREE.MeshStandardMaterial({side:THREE.DoubleSide,color:"red"})
)

let Box2 = new THREE.Mesh(
    new THREE.BoxGeometry(10,10),
    new THREE.MeshStandardMaterial({side:THREE.DoubleSide,color:"blue"})
)

let Box3 = new THREE.Mesh(
    new THREE.BoxGeometry(10,10),
    new THREE.MeshStandardMaterial({side:THREE.DoubleSide,color:"green"})
)

let Box4 = new THREE.Mesh(
    new THREE.BoxGeometry(10,10),
    new THREE.MeshStandardMaterial({side:THREE.DoubleSide,color:"yellow"})
)
Box1.scale.set(0.5,0.5,2)
Box2.scale.set(0.5,0.5,0.5)
Box3.scale.set(0.5,0.5,0.5)
Box4.scale.set(0.5,0.5,2)

Box1.position.set(2.5,0,-2.5)
Box2.position.set(-2.5,0,-2.5)
Box3.position.set(2.5,0,2.5)
Box4.position.set(-2.5,0,2.5)

Box1.rotation.x = Math.PI * 0.5
Box2.rotation.x = Math.PI * 0.5
Box3.rotation.x = Math.PI * 0.5
Box4.rotation.x = Math.PI * 0.5

sc.add(Box1,Box2,Box3,Box4,pointLight)

let otherBoxes = [Box2,Box3]

// ذخیره وضعیت toggle برای هر باکس
let boxToggleStates = new Map()
boxToggleStates.set(Box2, false) // false = اندازه اصلی, true = اندازه بزرگ
boxToggleStates.set(Box3, false)

// ذخیره اندازه‌های اصلی و هدف
const originalScale = { x: 0.5, y: 0.5, z: 0.5 }
const targetScale = { x: 0.5, y: 0.5, z: 3 }

// راه‌اندازی raycaster برای تشخیص کلیک
let raycaster = new THREE.Raycaster()
let mouse = new THREE.Vector2()

// تابع برای تبدیل موقعیت موس به مختصات normalized
function onMouseClick(event) {
    // محاسبه موقعیت موس در مختصات normalized (-1 تا +1)
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1
    
    // به‌روزرسانی raycaster
    raycaster.setFromCamera(mouse, camera)
    
    // بررسی تقاطع با باکس‌های آبی و سبز
    const intersects = raycaster.intersectObjects(otherBoxes)
    
    if (intersects.length > 0) {
        const clickedBox = intersects[0].object
        
        // گرفتن وضعیت فعلی toggle
        const currentState = boxToggleStates.get(clickedBox)
        
        // تعیین اندازه هدف بر اساس وضعیت فعلی
        const targetScaleToUse = currentState ? originalScale : targetScale
        
        // انیمیشن به اندازه هدف با GSAP
        gsap.to(clickedBox.scale, {
            x: targetScaleToUse.x,
            y: targetScaleToUse.y,
            z: targetScaleToUse.z,
            duration: 1,
            ease: "power2.out"
        })
        
        // تغییر وضعیت toggle
        boxToggleStates.set(clickedBox, !currentState)
    }
}



let size = {
    width : window.innerWidth,
    height : window.innerHeight
}

window.addEventListener('resize',()=>{
    size.width = window.innerWidth
    size.height = window.innerHeight
    camera.aspect = size.width / size.height
    camera.updateProjectionMatrix()
    renderer.setSize(size.width,size.height)
})




let camera = new THREE.PerspectiveCamera(75,size.width/size.height)
camera.position.z = 12
// camera.position.y = 4


let canvas = document.querySelector('.web')
let renderer = new THREE.WebGLRenderer({
    canvas,
    antialias:true,
    alpha:false
})

renderer.setSize(size.width,size.height)

// اضافه کردن event listener به canvas
canvas.addEventListener('click', onMouseClick)

// اضافه کردن کنترل‌های موس
let controls = new OrbitControls(camera, canvas)
controls.enableDamping = true
controls.dampingFactor = 0.05


let clock = new THREE.Clock()
let animation = ()=>{
    
    let elaps = clock.getElapsedTime()

    // به‌روزرسانی کنترل‌ها
    controls.update()
    
    renderer.render(sc,camera)
    window.requestAnimationFrame(animation)
}
animation()