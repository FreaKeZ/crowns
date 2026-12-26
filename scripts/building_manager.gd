extends RefCounted
class_name BuildingManager

const COSTS := {
	"house": {"wood": 20, "gold": 10},
	"farm": {"wood": 25, "stone": 5},
	"lumber_camp": {"wood": 15, "stone": 5},
	"quarry": {"wood": 15, "gold": 10},
	"dock": {"wood": 60, "stone": 20}
}
var buildings: Array[Dictionary] = []

func place(kind: String, tile: Vector2i, economy: EconomyManager, world: WorldGenerator) -> bool:
	if not COSTS.has(kind) or not world.can_found(tile.x, tile.y):
		return false
	if kind == "dock":
		return false # Dock placement is reserved for validated coastal tiles.
	if not economy.spend(COSTS[kind]):
		return false
	buildings.append({"kind": kind, "tile": tile, "level": 1})
	return true
