extends Node2D

const TILE := GameConfig.TILE_SIZE
const MAP_ORIGIN := Vector2(24, 72)
const PANEL_X := 930.0

var world := WorldGenerator.new()
var economy := EconomyManager.new()
var kingdom := KingdomManager.new()
var buildings := BuildingManager.new()
var resources := ResourceManager.new()
var selected_tile := Vector2i(-1, -1)
var day_elapsed := 0.0
var day_number := 1
var is_night := false
var message := "Escolha um local fértil para fundar sua capital."
var build_mode := ""

func _ready() -> void:
	world.generate()
	resources.rebuild_from_world(world)
	queue_redraw()

func _process(delta: float) -> void:
	day_elapsed += delta
	if day_elapsed >= GameConfig.DAY_NIGHT_CYCLE_SECONDS:
		day_elapsed = 0.0
		is_night = not is_night
		if not is_night:
			day_number += 1
		if kingdom.founded and day_number > GameConfig.INVASIONS_AFTER_NIGHT:
			message = "Atenção: as invasões já podem ocorrer!"
		queue_redraw()

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode == KEY_R and not kingdom.founded:
			world.generate()
			resources.rebuild_from_world(world)
			selected_tile = Vector2i(-1, -1)
			message = "Novo mundo gerado. Escolha onde fundar."
			queue_redraw()
		elif event.keycode == KEY_ESCAPE:
			build_mode = ""
			message = "Ação cancelada."
			queue_redraw()
	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		var mouse_event := event as InputEventMouseButton
		var pos: Vector2 = mouse_event.position
		if pos.x < PANEL_X:
			var tile := Vector2i(floori((pos.x - MAP_ORIGIN.x) / TILE), floori((pos.y - MAP_ORIGIN.y) / TILE))
			if tile.x >= 0 and tile.y >= 0 and tile.x < GameConfig.WORLD_COLUMNS and tile.y < GameConfig.WORLD_ROWS:
				if not kingdom.founded:
					selected_tile = tile
					message = "Local selecionado." if world.can_found(tile.x, tile.y) else "Escolha uma área terrestre mais ampla."
				elif build_mode == "house":
					if buildings.place("house", tile, economy, world):
						message = "Residência construída."
					else:
						message = "Não foi possível construir neste local."
				queue_redraw()
		elif pos.x > PANEL_X and pos.y > 250 and pos.y < 310 and not kingdom.founded:
			if world.can_found(selected_tile.x, selected_tile.y):
				kingdom.found("Coroa de Dominion", selected_tile)
				message = "Seu reino foi fundado. Que comece a expansão!"
			else:
				message = "Selecione primeiro um terreno válido no mapa."
			queue_redraw()
		elif pos.x > PANEL_X and pos.y > 330 and pos.y < 390 and kingdom.founded:
			build_mode = "house"
			message = "Modo construção: clique em um terreno válido."
			queue_redraw()

func _draw() -> void:
	draw_rect(Rect2(Vector2.ZERO, Vector2(1280, 720)), Color("#111923"))
	draw_rect(Rect2(0, 0, 1280, 52), Color("#182633"))
	draw_string(ThemeDB.fallback_font, Vector2(24, 34), "CROWNS OF DOMINION", HORIZONTAL_ALIGNMENT_LEFT, -1, 22, Color("#e7d5a5"))
	draw_string(ThemeDB.fallback_font, Vector2(690, 33), "DIA %d  |  %s" % [day_number, "NOITE" if is_night else "DIA"], HORIZONTAL_ALIGNMENT_LEFT, -1, 15, Color("#d6dce0"))
	_draw_world()
	_draw_panel()

func _draw_world() -> void:
	for y in range(GameConfig.WORLD_ROWS):
		for x in range(GameConfig.WORLD_COLUMNS):
			var cell: Dictionary = world.cells[y][x]
			var color := Color("#172b3a")
			if cell.land:
				color = Color("#536b48")
				match cell.resource:
					"forest": color = Color("#365b3e")
					"stone": color = Color("#777b78")
					"ore": color = Color("#76614b")
					"food": color = Color("#8b8950")
			var rect := Rect2(MAP_ORIGIN + Vector2(x, y) * TILE, Vector2(TILE - 1, TILE - 1))
			draw_rect(rect, color)
			if cell.land and cell.resource != "":
				var dot := Color("#b4c78b")
				if cell.resource == "stone": dot = Color("#d1d3cf")
				elif cell.resource == "ore": dot = Color("#d49a63")
				elif cell.resource == "food": dot = Color("#d8c56e")
				draw_circle(rect.position + Vector2(8, 8), 2.0, dot)
	if selected_tile.x >= 0:
		var selected := Rect2(MAP_ORIGIN + Vector2(selected_tile) * TILE, Vector2(TILE - 1, TILE - 1))
		draw_rect(selected, Color("#f1d37b"), false, 2.0)
	if kingdom.founded:
		var capital := MAP_ORIGIN + Vector2(kingdom.capital_tile) * TILE + Vector2(8, 8)
		draw_circle(capital, 7, Color("#f1d37b"))
		draw_circle(capital, 3, Color("#6d2727"))

func _draw_panel() -> void:
	draw_rect(Rect2(PANEL_X, 52, 350, 668), Color("#1a2834"))
	draw_line(Vector2(PANEL_X, 52), Vector2(PANEL_X, 720), Color("#88734b"), 2)
	var font := ThemeDB.fallback_font
	draw_string(font, Vector2(954, 88), "PAINEL DO REINO", HORIZONTAL_ALIGNMENT_LEFT, -1, 18, Color("#e7d5a5"))
	draw_string(font, Vector2(954, 124), "Ouro: %d" % economy.gold, HORIZONTAL_ALIGNMENT_LEFT, -1, 15, Color.WHITE)
	draw_string(font, Vector2(954, 148), "Alimento: %d" % economy.food, HORIZONTAL_ALIGNMENT_LEFT, -1, 15, Color.WHITE)
	draw_string(font, Vector2(954, 172), "Madeira: %d" % economy.wood, HORIZONTAL_ALIGNMENT_LEFT, -1, 15, Color.WHITE)
	draw_string(font, Vector2(954, 196), "Pedra: %d" % economy.stone, HORIZONTAL_ALIGNMENT_LEFT, -1, 15, Color.WHITE)
	if not kingdom.founded:
		_draw_button(Rect2(954, 250, 286, 48), "FUNDAR REINO")
	else:
		draw_string(font, Vector2(954, 232), kingdom.kingdom_name, HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color("#e7d5a5"))
		draw_string(font, Vector2(954, 258), "Castelo: nível %d/5" % kingdom.castle_level, HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color.WHITE)
		_draw_button(Rect2(954, 330, 286, 48), "CONSTRUIR RESIDÊNCIA")
	draw_string(font, Vector2(954, 430), "INFORMAÇÕES", HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color("#e7d5a5"))
	draw_multiline_string(font, Vector2(954, 474), message, HORIZONTAL_ALIGNMENT_LEFT, 286, 14, 0, Color("#d6dce0"))
	draw_string(font, Vector2(954, 625), "R: novo mundo  |  ESC: cancelar", HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color("#9eabb4"))
	draw_string(font, Vector2(954, 652), "Ciclo dia/noite: 120 segundos", HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color("#9eabb4"))

func _draw_button(rect: Rect2, label: String) -> void:
	draw_rect(rect, Color("#665536"))
	draw_rect(rect, Color("#c5a66b"), false, 2)
	draw_string(ThemeDB.fallback_font, rect.position + Vector2(18, 30), label, HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color("#fff1cf"))
