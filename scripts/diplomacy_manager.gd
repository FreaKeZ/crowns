extends RefCounted
class_name DiplomacyManager

var relations: Dictionary = {}

func initialize_rivals() -> void:
	relations.clear()
	for i in range(GameConfig.RIVAL_KINGDOMS):
		relations["Reino %02d" % (i + 1)] = {"relation": 0, "status": "neutral"}

func change_relation(kingdom_name: String, amount: int) -> void:
	if relations.has(kingdom_name):
		relations[kingdom_name].relation = clampi(int(relations[kingdom_name].relation) + amount, -100, 100)

func set_status(kingdom_name: String, status: String) -> void:
	if relations.has(kingdom_name):
		relations[kingdom_name].status = status
