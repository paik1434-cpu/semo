# 라이노 도장 연동 (SketchUp). 정해진 동작만 처리합니다. 지우려면 이 파일을 삭제하세요.
require 'sketchup.rb'
require 'json'
require 'fileutils'

module RhinoDojoBridge
  BOX = File.join((ENV['LOCALAPPDATA'] || Dir.home).tr('\\', '/'), 'rhino_dojo', 'sketchup')
  M = 39.37007874015748 # SketchUp 내부 단위는 인치

  def self.guides(model)
    model.entities.grep(Sketchup::Group).select { |g| g.name.start_with?('앱가이드') }
  end

  def self.wipe(model)
    guides(model).each { |g| g.locked = false; g.erase! }
  end

  def self.material(model, name, rgb)
    m = model.materials[name] || model.materials.add(name)
    m.color = Sketchup::Color.new(*rgb)
    m
  end

  def self.make(model, name, pack, rgb)
    t, l = pack
    return if t.empty? && l.empty?
    g = model.entities.add_group
    g.name = name
    pt = ->(a, i) { Geom::Point3d.new(a[i] * M, a[i + 1] * M, a[i + 2] * M) }
    unless t.empty?
      mesh = Geom::PolygonMesh.new
      (0...t.size).step(9) { |i| mesh.add_polygon(pt.(t, i), pt.(t, i + 3), pt.(t, i + 6)) }
      mat = material(model, "dojo_#{rgb.join('_')}", rgb)
      g.entities.add_faces_from_mesh(mesh, Geom::PolygonMesh::AUTO_SOFTEN | Geom::PolygonMesh::SMOOTH_SOFT_EDGES, mat, mat)
    end
    (0...l.size).step(6) { |i| g.entities.add_edges(pt.(l, i), pt.(l, i + 3)) }
    g
  end

  def self.walk(ents, tr, out, edges_too)
    ents.each do |e|
      next if e.hidden? || !e.layer.visible?
      case e
      when Sketchup::Face
        mesh = e.mesh
        (1..mesh.count_polygons).each do |i|
          mesh.polygon_points_at(i).each { |p| q = p.transform(tr); out[:T].push((q.x / M).round(3), (q.y / M).round(3), (q.z / M).round(3)) }
        end
      when Sketchup::Edge
        next unless edges_too && e.faces.empty?
        [e.start.position, e.end.position].each { |p| q = p.transform(tr); out[:L].push((q.x / M).round(3), (q.y / M).round(3), (q.z / M).round(3)) }
      when Sketchup::Group, Sketchup::ComponentInstance
        next if e.respond_to?(:name) && e.name.start_with?('앱가이드')
        walk(e.definition.entities, tr * e.transformation, out, edges_too)
      end
      raise '물체가 너무 커요. 보낼 것만 선택하세요.' if out[:T].size + out[:L].size > 1_500_000
    end
  end

  def self.handle(q)
    model = Sketchup.active_model
    case q['action']
    when 'clear', 'show', 'import'
      model.start_operation('라이노 도장', true)
      if q['action'] == 'import'
        make(model, "가져온_#{q['from']}", q['pack'], [150, 150, 150])
      else
        wipe(model)
        if q['action'] == 'show'
          [['앱가이드_이전', q['old'], [130, 135, 140]], ['앱가이드_이번', q['neu'], [215, 95, 50]]].each do |n, p, c|
            g = make(model, n, p, c)
            g.locked = true if g
          end
        end
      end
      model.commit_operation
      {}
    when 'grab'
      out = { T: [], L: [] }
      sel = model.selection.to_a
      walk(sel.empty? ? model.entities : sel, Geom::Transformation.new, out, true)
      out.merge(count: (sel.empty? ? model.entities.size : sel.size), selected: !sel.empty?)
    when 'state'
      ents = model.entities.to_a
      { count: ents.size, selected: model.selection.size,
        objects: ents.first(25).map { |e| b = e.bounds; { type: e.typename, size_m: [b.width / M, b.height / M, b.depth / M].map { |v| v.round(2) } } } }
    else
      raise '알 수 없는 동작'
    end
  end

  def self.tick
    FileUtils.mkdir_p(BOX)
    File.write(File.join(BOX, 'alive'), Time.now.to_f.to_s)
    path = File.join(BOX, 'req.json')
    return unless File.exist?(path)
    q = JSON.parse(File.read(path, encoding: 'utf-8'))
    File.delete(path)
    res = begin
      { ok: true }.merge(handle(q))
    rescue StandardError => e
      { ok: false, msg: e.message }
    end
    tmp = File.join(BOX, 'res.tmp')
    File.write(tmp, JSON.generate({ id: q['id'] }.merge(res)))
    File.rename(tmp, File.join(BOX, 'res.json'))
  rescue StandardError => e
    puts "dojo bridge: #{e.message}"
  end

  unless file_loaded?(__FILE__)
    UI.start_timer(0.5, true) { tick }
    file_loaded(__FILE__)
  end
end
