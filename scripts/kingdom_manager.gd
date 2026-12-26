extends RefCounted
class_name KingdomManager

var founded := false
var capital_tile := Vector2i(-1, -1)
var kingdom_name := "Novo Reino"
var castle_level := 1
var wall_level := 0
var rival_count := GameConfig.RIVAL_KINGDOMS

func found(name: String, tile: Vector2i) -> void:
	kingdom_name = name.strip_edges() if not name.strip_edges().is_empty() else "Novo Reino"
	capital_tile = tile
	founded = true
