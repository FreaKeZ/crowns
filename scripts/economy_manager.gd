extends RefCounted
class_name EconomyManager

var gold := 120
var food := 100
var wood := 80
var stone := 40
var iron := 0

func add_resource(resource: String, amount: int) -> void:
	match resource:
		"gold": gold += amount
		"food": food += amount
		"wood": wood += amount
		"stone": stone += amount
		"iron": iron += amount

func can_afford(cost: Dictionary) -> bool:
	for key in cost:
		if int(get(key)) < int(cost[key]):
			return false
	return true

func spend(cost: Dictionary) -> bool:
	if not can_afford(cost):
		return false
	for key in cost:
		set(key, int(get(key)) - int(cost[key]))
	return true

func snapshot() -> Dictionary:
	return {"gold": gold, "food": food, "wood": wood, "stone": stone, "iron": iron}
