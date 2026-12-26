extends RefCounted
class_name WorldGenerator

const COLS := GameConfig.WORLD_COLUMNS
const ROWS := GameConfig.WORLD_ROWS

var cells: Array = []
var continent_centers: Array[Vector2i] = []

func generate(seed_value: int = -1) -> void:
	var rng := RandomNumberGenerator.new()
	if seed_value < 0:
		rng.randomize()
	else:
		rng.seed = seed_value
	cells.clear()
	continent_centers = [
		Vector2i(23, 14), Vector2i(70, 13),
		Vector2i(24, 40), Vector2i(72, 39)
	]
	for y in range(ROWS):
		var row: Array = []
		for x in range(COLS):
			var land := false
			for i in range(continent_centers.size()):
				var c: Vector2i = continent_centers[i]
				var rx := 15.0 if i % 2 == 0 else 17.0
				var ry := 9.0 if i < 2 else 10.0
				var dx := float(x - c.x) / rx
				var dy := float(y - c.y) / ry
				var noise := rng.randf_range(-0.12, 0.12)
				if dx * dx + dy * dy + noise < 1.0:
					land = true
					break
			var cell := {"land": land, "resource": "", "continent": -1}
			if land:
				var nearest := 999999.0
				for i in range(continent_centers.size()):
					var d := Vector2(x, y).distance_squared_to(Vector2(continent_centers[i]))
					if d < nearest:
						nearest = d
						cell["continent"] = i
				var roll := rng.randf()
				if roll < 0.20: cell["resource"] = "forest"
				elif roll < 0.29: cell["resource"] = "stone"
				elif roll < 0.35: cell["resource"] = "ore"
				elif roll < 0.43: cell["resource"] = "food"
			row.append(cell)
		cells.append(row)

func get_cell(x: int, y: int) -> Dictionary:
	if y < 0 or y >= ROWS or x < 0 or x >= COLS:
		return {}
	return cells[y][x]

func can_found(x: int, y: int) -> bool:
	var cell := get_cell(x, y)
	if cell.is_empty() or not cell.land:
		return false
	for oy in range(-1, 2):
		for ox in range(-1, 2):
			var neighbor := get_cell(x + ox, y + oy)
			if neighbor.is_empty() or not neighbor.land:
				return false
	return true
