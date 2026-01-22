
import pygame
import random
import sys
import colorsys

# --- Configuration & Constants ---
WIDTH, HEIGHT = 800, 600
BLOCK_SIZE = 20
FONT_STYLE = "consolas"
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)
RED = (255, 80, 80)
GREEN = (0, 255, 0)

# --- Initialization ---
pygame.init()
screen = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption("Snake Rush: Python Edition")
clock = pygame.time.Clock()

font_score = pygame.font.SysFont(FONT_STYLE, 25)
font_large = pygame.font.SysFont(FONT_STYLE, 50)

def get_high_score():
    """Retrieves high score from a local file or returns 0 if not found."""
    try:
        with open("highscore.txt", "r") as f:
            return int(f.read())
    except:
        return 0

def save_high_score(score):
    """Saves the high score to a local file."""
    high_score = get_high_score()
    if score > high_score:
        with open("highscore.txt", "w") as f:
            f.write(str(score))

def draw_text(text, font, color, x, y, center=False):
    """Utility to render text on the screen."""
    img = font.render(text, True, color)
    rect = img.get_rect()
    if center:
        rect.center = (x, y)
    else:
        rect.topleft = (x, y)
    screen.blit(img, rect)

def game_loop():
    """Main game logic loop."""
    game_over = False
    game_close = False

    # Snake start position
    x1, y1 = WIDTH / 2, HEIGHT / 2
    x1_change, y1_change = 0, 0

    snake_list = []
    length_of_snake = 1
    
    # Random food position
    foodx = round(random.randrange(0, WIDTH - BLOCK_SIZE) / BLOCK_SIZE) * BLOCK_SIZE
    foody = round(random.randrange(0, HEIGHT - BLOCK_SIZE) / BLOCK_SIZE) * BLOCK_SIZE

    # "Rush" Variables
    current_speed = 10
    score = 0
    bg_hue = 0.6  # Start with a nice blue-ish hue
    high_score = get_high_score()

    while not game_over:

        while game_close:
            # Game Over Screen Logic
            current_bg = [int(x * 255) for x in colorsys.hsv_to_rgb(bg_hue, 0.4, 0.2)]
            screen.fill(current_bg)
            
            draw_text("GAME OVER!", font_large, RED, WIDTH / 2, HEIGHT / 2 - 50, True)
            draw_text(f"Final Score: {score}", font_score, WHITE, WIDTH / 2, HEIGHT / 2 + 10, True)
            draw_text("Press C to Restart or Q to Quit", font_score, WHITE, WIDTH / 2, HEIGHT / 2 + 50, True)
            
            save_high_score(score)
            pygame.display.update()

            for event in pygame.event.get():
                if event.type == pygame.KEYDOWN:
                    if event.key == pygame.K_q:
                        game_over = True
                        game_close = False
                    if event.key == pygame.K_c:
                        game_loop() # Restart
                if event.type == pygame.QUIT:
                    pygame.quit()
                    sys.exit()

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                pygame.quit()
                sys.exit()
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_LEFT and x1_change == 0:
                    x1_change = -BLOCK_SIZE
                    y1_change = 0
                elif event.key == pygame.K_RIGHT and x1_change == 0:
                    x1_change = BLOCK_SIZE
                    y1_change = 0
                elif event.key == pygame.K_UP and y1_change == 0:
                    y1_change = -BLOCK_SIZE
                    x1_change = 0
                elif event.key == pygame.K_DOWN and y1_change == 0:
                    y1_change = BLOCK_SIZE
                    x1_change = 0

        # Boundary checks
        if x1 >= WIDTH or x1 < 0 or y1 >= HEIGHT or y1 < 0:
            game_close = True
        
        x1 += x1_change
        y1 += y1_change
        
        # Shift background color based on current hue
        rgb_bg = [int(x * 255) for x in colorsys.hsv_to_rgb(bg_hue, 0.5, 0.15)]
        screen.fill(rgb_bg)

        # Draw Food
        pygame.draw.rect(screen, RED, [foodx, foody, BLOCK_SIZE, BLOCK_SIZE])
        
        # Snake movement
        snake_head = [x1, y1]
        snake_list.append(snake_head)
        if len(snake_list) > length_of_snake:
            del snake_list[0]

        # Self-collision check
        for x in snake_list[:-1]:
            if x == snake_head:
                game_close = True

        # Draw Snake
        for segment in snake_list:
            pygame.draw.rect(screen, GREEN, [segment[0], segment[1], BLOCK_SIZE, BLOCK_SIZE])
            # Draw a small border on segments for better visibility
            pygame.draw.rect(screen, BLACK, [segment[0], segment[1], BLOCK_SIZE, BLOCK_SIZE], 1)

        # UI Rendering
        draw_text(f"Score: {score}", font_score, WHITE, 10, 10)
        draw_text(f"High Score: {max(high_score, score)}", font_score, WHITE, 10, 35)

        pygame.display.update()

        # Food collision logic
        if x1 == foodx and y1 == foody:
            foodx = round(random.randrange(0, WIDTH - BLOCK_SIZE) / BLOCK_SIZE) * BLOCK_SIZE
            foody = round(random.randrange(0, HEIGHT - BLOCK_SIZE) / BLOCK_SIZE) * BLOCK_SIZE
            length_of_snake += 1
            score += 10
            
            # --- The "Rush" Twist ---
            current_speed *= 1.05  # 5% speed increase
            bg_hue = (bg_hue + 0.05) % 1.0  # Shift background hue

        clock.tick(current_speed)

    pygame.quit()
    sys.exit()

if __name__ == "__main__":
    game_loop()
