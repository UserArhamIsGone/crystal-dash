;; Crystal Dash core module: WebAssembly computes score awards.
(module
  (func (export "run") (result i32)
    i32.const 100
  )
  (func (export "award") (param $current i32) (param $points i32) (result i32)
    local.get $current
    local.get $points
    i32.add
  )
)
