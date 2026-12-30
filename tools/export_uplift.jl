# Export a stored LDPM base plate uplift result (.jls) to flat binaries for tools/uplift_backdrop.py.
#   julia tools/export_uplift.jl type2.jls <outdir>
using Serialization
R = deserialize(ARGS[1]); out = ARGS[2]; mkpath(out)
w(name, a) = write(joinpath(out, name), a)
F = R.frames; s = R.steel
w("X.f4", Float32.(R.X)); w("fi.i4", Int32.(R.fi)); w("fj.i4", Int32.(R.fj)); w("verts.f4", Float32.(R.verts))
w("u.f4", cat((Float32.(f.u) for f in F)...; dims = 3)); w("th.f4", cat((Float32.(f.th) for f in F)...; dims = 3))
w("w.f4", Float32.(F[end].w))
w("sX.f4", Float32.(s.X)); w("cells.i4", Int32[c[i] for i in 1:8, c in s.cells])
w("us.f4", cat((length(f.us) == 0 ? zeros(Float32, size(s.X)) : Float32.(f.us) for f in F)...; dims = 3))
w("vm.f4", cat((length(f.vm) == 0 ? zeros(Float32, size(s.X, 2)) : Float32.(f.vm) for f in F)...; dims = 2))
w("top.i4", Int32.(s.top)); w("H.f8", Float64[h[k] for k in 1:2, h in R.H]); w("d.f8", Float64[f.d for f in F])
open(joinpath(out, "meta.txt"), "w") do io
    println(io, "ring ", join(R.ring, " ")); println(io, "ax ", join(Iterators.flatten(R.ax), " "))
    for (n, r) in s.bodies; println(io, "body ", first(r), " ", last(r), " ", n); end
end
println(R.case, "\nring ", R.ring, "\nax ", R.ax, "\nbodies ", s.bodies)
