import json
import os

def ekstrak_sengkalan(input_filename, output_filename):
    # --- PERBAIKAN PATH UNTUK VSCODE ---
    # Dapatkan direktori (folder) tempat script main.py ini berada
    script_dir = os.path.dirname(os.path.abspath(__file__))
    
    # Gabungkan path folder tersebut dengan nama fail
    input_file = os.path.join(script_dir, input_filename)
    output_file = os.path.join(script_dir, output_filename)
    # -----------------------------------

    superscript_map = {
        '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
        '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9'
    }
    
    watak_dict = {i: set() for i in range(10)}
    
    try:
        # Sekarang input_file sudah berisi path lengkap (absolute path)
        with open(input_file, 'r', encoding='utf-8') as f:
            lines = f.readlines()
    except FileNotFoundError:
        print(f"Error: Fail {input_file} tidak ditemukan.")
        return

    for line in lines:
        line = line.strip()
        if not line:
            continue
            
        for sup, norm in superscript_map.items():
            line = line.replace(sup, norm)
            
        parts = line.split(maxsplit=1)
        if len(parts) < 2:
            continue
            
        year_str = parts[0]
        phrase = parts[1]
        
        words = [w for w in phrase.split() if w.lower() != 'iṅ']
        
        reversed_year = year_str[::-1]
        
        if len(words) > len(reversed_year):
            reversed_year += '0' * (len(words) - len(reversed_year))
            
        for i in range(len(words)):
            if i < len(reversed_year):
                digit = int(reversed_year[i])
                watak_dict[digit].add(words[i])
                
    with open(output_file, 'w', encoding='utf-8') as f_out:
        for i in range(10):
            kata_list = sorted(list(watak_dict[i]))
            formatted_list = json.dumps(kata_list, ensure_ascii=False)
            f_out.write(f'nilai{i} = {formatted_list}\n')

    print(f"Ekstraksi berhasil! Silakan periksa fail: {output_file}")

# Jalankan fungsi
if __name__ == '__main__':
    ekstrak_sengkalan('daftar_sengkalan.txt', 'daftar_kata.txt')