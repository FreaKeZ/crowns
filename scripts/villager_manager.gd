extends RefCounted
class_name VillagerManager

var villagers: Array[Dictionary] = []

func add_villager(profession: String = "unassigned") -> void:
	villagers.append({"profession": profession, "working": false})

func assign(index: int, profession: String) -> bool:
	if index < 0 or index >= villagers.size():
		return false
	villagers[index].profession = profession
	return true

func count_profession(profession: String) -> int:
	var total := 0
	for villager in villagers:
		if villager.profession == profession:
			total += 1
	return total
