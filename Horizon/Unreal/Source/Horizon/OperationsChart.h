#pragma once

class AHUD;
class UCanvas;
namespace Reef { class Watch; }

void DrawOperationsChart(AHUD& Hud, UCanvas* Board, float X, float Y, float Width,
                         float Height, const Reef::Watch& Watch);
