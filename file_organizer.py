#___________This is an basic file organizer build by me during my process of learning python

#___________________________________STEPS FOR EXCECUTION_____________________________________
#___step 1: create a folder called files in you current working directry
#___srep 2: pull all the files in the newly created files directry
#___step 3: activate the script and see the result


import os
import shutil

def cat_find(ext):      # finding the categories
    categories = {
        'Images': ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.svg'],
        'Documents': ['.pdf', '.doc', '.docx', '.txt', '.rtf', '.odt'],
        'Audio': ['.mp3', '.wav', '.aac', '.flac', '.ogg'],
        'Video': ['.mp4', '.mov', '.avi', '.mkv', '.wmv'],
        'Spreadsheets': ['.xls', '.xlsx', '.csv', '.ods'],
        'Archives': ['.zip', '.rar', '.7z', '.tar', '.gz'],
    }

    for i,j in categories.items():
        if ext in j:
            return i
    return "others"

t_d=os.path.join(os.getcwd(),"files")   
os.chdir(t_d)
f=os.listdir()
print(f)
for i in f:                            #main_logic
    if os.path.isfile(i):
        name,ext=os.path.splitext(i)
        fol=cat_find(ext)
        if fol not in os.listdir():
            os.mkdir(fol)
        shutil.move(i,fol)
print("Your files are organized sucessfully")            

