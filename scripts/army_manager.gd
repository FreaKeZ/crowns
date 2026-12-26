extends RefCounted
class_name ArmyManager

var soldiers := 0
var ships: Array[Dictionary] = []

func recruit(amount: int, available_food: int) -> bool:
	if amount <= 0 or soldiers + amount > GameConfig.MAX_RECRUITABLE_SOLDIERS:
		return false
	if available_food < amount * 2:
		return false
	soldiers += amount
	return true

func embark(amount: int, ship_index: int) -> bool:
	if ship_index < 0 or ship_index >= ships.size() or amount <= 0:
		return false
	var ship: Dictionary = ships[ship_index]
	if int(ship.get("soldiers", 0)) + amount > GameConfig.SHIP_SOLDIER_CAPACITY or amount > soldiers:
		return false
	ship.soldiers = int(ship.get("soldiers", 0)) + amount
	soldiers -= amount
	ships[ship_index] = ship
	return true
