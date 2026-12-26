extends RefCounted
class_name ResourceManager

var deposits: Dictionary = {}

func rebuild_from_world(world: WorldGenerator) -> void:
	deposits.clear()
	for y in range(GameConfig.WORLD_ROWS):
		for x in range(GameConfig.WORLD_COLUMNS):
			var cell: Dictionary = world.get_cell(x, y)
			if cell.get("resource", "") != "":
				var kind: String = cell.resource
				if not deposits.has(kind):
					deposits[kind] = []
				deposits[kind].append(Vector2i(x, y))

func count(kind: String) -> int:
	return deposits.get(kind, []).size()
